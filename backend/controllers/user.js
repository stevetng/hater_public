"use strict";

var mongoose = require("mongoose");
const User = require("../models/userModel");
const Message = require("../models/messageModel");
const Conversation = require("../models/conversationModel");
const twilio = require("twilio");
const { generateInsults } = require("./insultGeneration");

require("dotenv").config();

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

exports.uploadPhrases = async function (aUser, aListOfAdvice) {
  // Set initial delivery date to tomorrow
  let myDeliveryDate = new Date();

  for (let pieceOfAdvice of aListOfAdvice) {
    if (aUser.messagingFrequency == "daily") {
      myDeliveryDate.setDate(myDeliveryDate.getDate() + 1);
    } else if (aUser.messagingFrequency == "weekly") {
      myDeliveryDate.setDate(myDeliveryDate.getDate() + 7);
    } else if (aUser.messagingFrequency == "monthly") {
      myDeliveryDate.setDate(myDeliveryDate.getDate() + 30);
    }

    var myMessage = new Message({
      username: aUser.name,
      phone: aUser.phone,
      content: pieceOfAdvice,
      deliveryDate: myDeliveryDate.toISOString().slice(0, 10),
    });
    myMessage.save();
  }
};

// retrieve single user's profile with matching id
exports.get_profile = async function (req, res) {
  User.findOne({ _id: req.params.userId }, function (err, user) {
    if (err) {
      res.send(err);
    } else {
      res.json(user);
    }
  });
};

exports.create_profile = async function (req, res) {
  delete req.body._id;
  var new_user = new User(req.body);

  try {
    const existingUser = await User.findOne({ phone: new_user.phone });
    if (existingUser) {
      console.log("This profile already exists");
      res.json("This user already exists");
      return;
    } else {
      console.log("new user " + req.body);
    }
  } catch (err) {
    console.log(err);
  }

  new_user.save(async function (err, user) {
    if (err) {
      console.log(err);
      res.send(err);
    } else {
      twilioClient.messages.create({
        body: "Welcome to auto hater sms serivce. We'll send you hate till you get better. Reply 'STOP' to opt out",
        from: process.env.TWILIO_PHONE_NUMBER,
        to: req.body.phone,
      });
      res.json("Successfully subscribed");
    }
  });

  var myNewConversation = new Conversation({
    username: new_user.name,
    phone: new_user.phone,
    messages: [],
  });

  myNewConversation.save();

  const myPiecesOfAdvice = await generateInsults(
    req.body.goals,
    new_user.messagingFrequency
  );

  console.log("total pieces of advice: " + myPiecesOfAdvice);
  console.log("num pieces of advice: " + myPiecesOfAdvice.length);

  // upload these to mongodb w/ dates scheduled for sending
  await exports.uploadPhrases(new_user, myPiecesOfAdvice);
};

exports.unsubscribe = async function (aPhoneNumber) {
  try {
    const user = await User.findOne({ phone: aPhoneNumber });
    if (!user) {
      console.log("Error unsubscribing user; not found " + aPhoneNumber);
      throw new Error("User not found");
    }

    if (user.activePeriods && user.activePeriods.length > 0) {
      const lastActivePeriod =
        user.activePeriods[user.activePeriods.length - 1];
      lastActivePeriod.end = new Date();
    }

    user.active = false;
    await user.save();

    // NOTE: should send a message back saying they've successfully opted out & can re-opt in at any time by saying "opt back in"

    return;
  } catch (err) {
    console.log("Error unsubscribing user " + aPhoneNumber);
    console.log(err);
    throw new Error(err.message);
  }
};

exports.optout_profile = async function (req, res) {
  try {
    unsubscribe(req.body.phone);
    res.json("Successfully unsubscribed");
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// NOTE: there is no opt-in workflow/hook in twilio yet
// also seems like the opt-out via sms one has been deleted? or can't be found?
exports.optin_profile = async function (req, res) {
  try {
    const user = await User.findOne({ phone: req.body.phone });
    if (!user) {
      return res.status(404).json("User not found");
    }

    if (user.activePeriods) {
      user.activePeriods.push({ start: Date.now(), end: Date.now() });
    }

    user.active = true;
    await user.save();

    res.json("Successfully unsubscribed");
  } catch (err) {
    res.status(500).send(err.message);
  }
};
