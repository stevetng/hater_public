"use strict";

const Anthropic = require("@anthropic-ai/sdk");

require("dotenv").config();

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

  if (msg.content && msg.content[0] && msg.content[0].text.length > 4) {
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

async function generateInsults(aGoals, aMessagingFrequency) {
  const myUserGoals = aGoals;
  const myStarterInsults = [
    "You spend more time watching yc youtube videos than building your startup - find the time to build.",
    "Your startup dreams are worth shit if you're sitting on your ass scrolling Twitter instead of coding.",
    "Every time you watch another How I Built a $1M Company video, some other hustler is actually building their product while you play pretend founder.",
    "You think Paul Graham's gonna descend from heaven and hand you Series A funding while you're binge-watching startup podcasts? F*ck no.",
    "Oh, you're projecting that V3? More like projecting your insecurities while avoiding the hard work of actually getting on the wall, you crash pad princess.",
    "Watching Alex Honnold documentaries while sitting on your couch doesn't make you a climber, it makes you a fucking spectator.",
    "Oh, you don't have time to practice? Funny how you have 2 hours to binge Netflix but can't find 15 fucking minutes to pick up those juggling balls.",
    "Oh, you're planning your study schedule for the 47th time? Your color-coded Excel sheet isn't gonna raise your score by a single f*cking point.",
    "Your future doctor Instagram bio is a joke if you can't even commit to 6 hours of focused study time, you healthcare hobbyist."
  ];
  let myIterationInsults = myStarterInsults;
  const phrasesToGenerateAtOnce =
    aMessagingFrequency == "daily"
      ? 20 + myStarterInsults.length // 1 month before re-generating insults
      : aMessagingFrequency == "weekly"
      ? 4 + myStarterInsults.length // 1 month before re-generating insults
      : 4 + myStarterInsults.length; // 4 months before re-generating insults
  var promptWithGoals = `Human: I need motivation to pursue my goals, but I'm not good at taking advice unless it's said harshly. Can you give me ${phrasesToGenerateAtOnce} creative, distinctm specific phrases of advice to motivate me? Here's my problem: ${myUserGoals}. Please be vulgar`;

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
          err +
          "\n going to retry starting with original insults"
      );
      myIterationInsults = myStarterInsults;
    }
    myRetries += 1;
  }

  return myPiecesOfAdvice;
}

module.exports = {
  generateInsults,
};
