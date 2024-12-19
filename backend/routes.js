"use strict";
const router = require("express").Router();
const express = require("express");
const user = require("./controllers/user");
const Conversation = require("./models/conversationModel");
const User = require("./models/userModel");
const { MessagingResponse } = require("twilio").twiml;
const { generateInsults } = require("./controllers/insultGeneration");

require("dotenv").config();

// Health Test
router.route("/").get((req, res) => {
  res.send("Success");
});

// #region Users
router.route("/api/users/profile/:userId").get((req, res) => {
  user.get_profile(req, res);
});
router.route("/api/users").post((req, res) => {
  user.create_profile(req, res);
});
router.route("/api/users/optout").post((req, res) => {
  user.optout_profile(req, res);
});

const urlencodedParser = express.urlencoded({ extended: true });

// https://www.twilio.com/docs/messaging/guides/webhook-request
// https://www.twilio.com/docs/messaging/tutorials/how-to-receive-and-reply/node-js
// Default Messaging Service for Conversations --> Integration --> Incoming Messages should be set to "Defer to sender's webhook"
// Default Messaging Service for Conversations --> Sender Pool should include a phone number
// the phone number (also found @ Phone Numbers/Manage/Active numbers/Configure) should have a webhook for Messaging Configuration
// the webhook should point at the backend server @ /sms

// each message can be found at Monitor --> Logs --> Messaging --> should show the results of the backend
router.route("/sms").post(urlencodedParser, async (req, res) => {
  const myTwilioMessagingResponse = new MessagingResponse();
  const receivedMessage = req.body.Body;
  await Conversation.updateOne(
    { phone: req.body.From },
    {
      $push: {
        messages: {
          content: req.body.Body,
          createdAt: new Date(),
          sentBy: "user",
        },
      },
    }
  );

  const myUser = await User.findOne({ phone: req.body.From });

  let myReply = "";
  if (receivedMessage.toLowerCase() == "stop") {
    try {
      user.unsubscribe(req.body.From);
      myReply = "Ack, you've been unsubscribed";
    } catch (err) {
      myReply =
        "Sorry, we had an issue unsubscribing you. Please try our website instead";
    }
  } else {
    // for this, we probably want to respond to the webhook *relatively* quickly
    const myConversation = await Conversation.findOne({ phone: req.body.From });

    if (myUser) {
      console.log(
        "Found user & conversation: " +
          myUser.name +
          " " +
          req.body.From +
          " " +
          myConversation.messages.length
      );
      for (let i = myConversation.messages.length - 1; i >= 0; i--) {
        if (myConversation.messages[i].sentBy == "system") {
          if (
            myConversation.messages[i].content.toLowerCase() ==
            "what're your new goals"
          ) {
            console.log("Found message sent by system asking for new goals");
            const myNewInsults = await generateInsults(
              req.body.Body,
              myUser.messagingFrequency
            );
            console.log("generated insults", myNewInsults.length);
            // TODO: add new goals to user... save old ones?
            await user.uploadPhrases(myUser, myNewInsults);
            myReply = "Got it";
          } else {
            myReply = "Sorry, didn't get that";
          }
          console.log("Replying with", myReply);
          break;
        }
      }
    } else {
      myReply = "Sorry, didn't get that";
      console.warn(
        "Received a message that didn't have a user associated with it: " +
          req.body.From +
          " " +
          req.body.Body
      );
    }
  }

  myTwilioMessagingResponse.message(myReply);
  Conversation.updateOne(
    { phone: req.body.From },
    {
      $push: {
        messages: { content: myReply, createdAt: new Date(), sentBy: "system" },
      },
    }
  );
  res.type("text/xml").send(myTwilioMessagingResponse.toString());
});
// #endregion

module.exports = router;
