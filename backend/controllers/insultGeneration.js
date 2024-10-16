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

async function generateInsults(aGoals, aMessagingFrequency) {
  const myUserGoals = aGoals;
  const myStarterInsults = [
    "Sweat more, complain less, you lazy fuck",
    "Your job isn't finished until it's done perfectly, so stop half-assing it, you lazy fuck",
    "Your work ethic should speak louder than your words, so let your actions do the talking",
    "Stop waiting for opportunities. Create them, you passive piece of shit",
    "Your paycheck reflects your effort. Increase both, or stay a broke loser",
  ];
  let myIterationInsults = myStarterInsults;
  const phrasesToGenerateAtOnce =
    aMessagingFrequency == "daily"
      ? 20 + myStarterInsults.length // 1 month before re-generating insults
      : aMessagingFrequency == "weekly"
      ? 4 + myStarterInsults.length // 1 month before re-generating insults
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

  return myPiecesOfAdvice;
}

module.exports = {
  generateInsults,
};
