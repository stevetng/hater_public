"use strict";

var mongoose = require("mongoose");
const User = require("../models/userModel");
const Message = require("../models/messageModel");
const twilio = require("twilio");
const Anthropic = require("@anthropic-ai/sdk");

require("dotenv").config();

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

function getClaudeFormattedInsultsFromList(aShortListOfInsults) {
  let myBaseString = "";
  for (let i = 0; i < aShortListOfInsults.length; i++) {
    myBaseString += `<${i}> ${aShortListOfInsults[i]} </${i}>\n`;
  }
  myBaseString += `<${aShortListOfInsults.length}>`;
  return myBaseString;
}

async function retryQuery(aInitialConversation) {
  const msg = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20240620",
    max_tokens: 8192,
    messages: aInitialConversation,
  });

  if (msg.content && msg.content[0] && msg.content[0].length > 4) {
    console.log("response from claude: " + msg.content);
    const myResponse = `${aInitialConversation[1].content
      .split("\n")
      .pop()}`.concat(msg.content[0].text);

    return myResponse;
  } else {
    console.log("Claude failure: " + msg.content);
    throw new Error("Failed to get message from Claude");
  }
}

function parseResponse(aResponse) {
  const myBracketRegex = /<(\d+)>(.*?)<\/\1>/g;
  if (typeof aResponse !== "string") {
    console.error("aResponse is not a string:", aResponse);
    return [];
  }
  const myMatches = aResponse.matchAll(myBracketRegex);
  const myFinalResponses = Array.from(myMatches, (match) =>
    match[2].trim()
  ).filter((response) => response != "");
  return myFinalResponses;
}

function uploadPhrases(aUser, aListOfAdvice) {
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
}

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

  const myUserGoals = req.body.goals;
  const myStarterInsults = [
    "Sweat more, complain less, you lazy fuck",
    "Your job isn't finished until it's done perfectly, so stop half-assing it, you lazy fuck",
    "Your work ethic should speak louder than your words, so let your actions do the talking",
    "Stop waiting for opportunities. Create them, you passive piece of shit",
    "Your paycheck reflects your effort. Increase both, or stay a broke loser",
  ];
  let myIterationInsults = myStarterInsults;
  const phrasesToGenerateAtOnce =
    new_user.messagingFrequency == "daily"
      ? 30 + myStarterInsults.length // 1 month before re-generating insults
      : new_user.messagingFrequency == "weekly"
      ? 16 + myStarterInsults.length // 4 months before re-generating insults
      : 4 + myStarterInsults.length; // 4 months before re-generating insults
  var promptWithGoals = `Human: I need motivation to pursue my goals, but I'm not good at taking advice unless it's said harshly. Can you give me ${phrasesToGenerateAtOnce} creative, distinct phrases of advice to motivate me? Here's my problem: ${myUserGoals}. Please be vulgar`;

  let myPiecesOfAdvice = [];
  const myMaxRetries = 5;
  let myRetries = 0;

  while (
    myPiecesOfAdvice.length < phrasesToGenerateAtOnce &&
    myRetries < myMaxRetries
  ) {
    console.log("performing get. current length is " + myPiecesOfAdvice.length);

    const claudePromptPrefilledResponse =
      `Assistant: sure!\n` +
      getClaudeFormattedInsultsFromList(myIterationInsults);
    let myMessages = [
      { role: "user", content: promptWithGoals },
      { role: "assistant", content: claudePromptPrefilledResponse },
    ];

    try {
      const mySecondaryResponse = await retryQuery(myMessages);
      const mySecondaryPiecesOfAdvice = parseResponse(mySecondaryResponse);
      if (mySecondaryPiecesOfAdvice.length > 0) {
        myPiecesOfAdvice.push(...mySecondaryPiecesOfAdvice);
        myIterationInsults = mySecondaryPiecesOfAdvice;
      } else {
        throw new Error("Did not receive any responses from this iteration");
      }
    } catch (err) {
      console.log(
        "received error: " +
          err.message +
          "\n going to retry starting with original insults"
      );
      myIterationInsults = myStarterInsults;
    }

    myRetries += 1;
  }
  console.log("total pieces of advice: " + myPiecesOfAdvice);
  console.log("num pieces of advice: " + myPiecesOfAdvice.length);

  // upload these to mongodb w/ dates scheduled for sending
  uploadPhrases(new_user, myPiecesOfAdvice);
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
