"use strict";
const router = require("express").Router();
const express = require("express");
const user = require("./controllers/user");
const { MessagingResponse } = require("twilio").twiml;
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
router.route("/sms").post(urlencodedParser, (req, res) => {
  const myTwilioMessagingResponse = new MessagingResponse();
  const receivedMessage = req.body.Body;

  if (receivedMessage.toLowerCase() == "stop") {
    try {
      user.unsubscribe(req.body.Author);
      myTwilioMessagingResponse.message("Ack, you've been unsubscribed");
    } catch (err) {
      myTwilioMessagingResponse.message(
        "Sorry, we had an issue unsubscribing you. Please try our website instead"
      );
    }
  } else {
    myTwilioMessagingResponse.message("Sorry, didn't get that");
  }

  res.type("text/xml").send(myTwilioMessagingResponse.toString());
});
// #endregion

module.exports = router;
