"use strict";

var mongoose = require("mongoose");
const User = require("../models/userModel");
const twilio = require("twilio");
require("dotenv").config();

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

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
};

exports.optout_profile = async function (req, res) {
  try {
    User.findOneAndUpdate(
      { phone: req.body.phone },
      { active: false },
      function (err, resp) {
        if (err) {
          res.send(err);
        }
        res.json("Successfully unsubscribed");
      }
    );
  } catch (err) {
    res.send(err);
  }
};
