"use strict";

const Anthropic = require("@anthropic-ai/sdk");
const theInsultCategories = require("./insultCategories.js");
const theInsultBases = require("./insultBases.js");
const theCategoryEmbeddings = require("./categoryEmbeddings.js");

require("dotenv").config();

const https = require("https");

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

async function retryAnthropicQuery(aInitialConversation) {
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

function parseAnthropicResponse(aResponse) {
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

async function getEmbeddingOfGoals(aGoals) {
  const myVoyageOptions = {
    hostname: "api.voyageai.com",
    path: "/v1/embeddings",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    },
    timeout: 10000,
  };
  console.log("api key: " + process.env.VOYAGE_API_KEY);

  const myEmbeddingPostData = JSON.stringify({
    input: aGoals,
    model: "voyage-3",
  });

  return new Promise((resolve, reject) => {
    const myVoyageReq = https.request(myVoyageOptions, (myVoyageRes) => {
      let responseData = "";

      myVoyageRes.setEncoding("utf8");

      // Collect data chunks
      myVoyageRes.on("data", (chunk) => {
        responseData += chunk;
      });

      // Once all data is received
      myVoyageRes.on("end", () => {
        try {
          const parsedData = JSON.parse(responseData);
          const embeddings = parsedData.data.map((item) => item.embedding);
          resolve(embeddings);
        } catch (error) {
          reject(`Error parsing response: ${error.message}`);
        }
      });
    });

    myVoyageReq.on("error", (e) => {
      reject(`Problem with request: ${e.message}`);
    });

    // Write data to request body
    myVoyageReq.write(myEmbeddingPostData);
    myVoyageReq.end();
  });
}

function cosineSimilarity(vecA, vecB) {
  console.log(typeof vecA, vecA);
  console.log(typeof vecB, vecB);
  const dotProduct = vecA.reduce((sum, a, idx) => sum + a * vecB[idx], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  console.log(dotProduct, magnitudeA, magnitudeB);
  return dotProduct / (magnitudeA * magnitudeB);
}

function findClosestEmbedding(embeddings, inputEmbedding) {
  let maxSimilarity = -Infinity;
  let closestIndex = -1;

  embeddings.forEach((embedding, idx) => {
    const similarity = cosineSimilarity(embedding, inputEmbedding);
    if (similarity > maxSimilarity) {
      maxSimilarity = similarity;
      closestIndex = idx;
    }
  });

  return closestIndex;
}

async function getStarterInsults(aGoals) {
  try {
    const myGoalsEmbedding = await getEmbeddingOfGoals(aGoals);

    const myClosestStarterInsultsIndex = findClosestEmbedding(
      theCategoryEmbeddings,
      myGoalsEmbedding[0]
    );
    console.log(
      "Assigned category -- " +
        theInsultCategories[myClosestStarterInsultsIndex]
    );
    return theInsultBases[myClosestStarterInsultsIndex];
  } catch (aError) {
    console.log("Error: " + aError);
  }
}

async function generateInsults(aGoals, aMessagingFrequency) {
  const myUserGoals = aGoals;
  const myStarterInsults = await getStarterInsults(aGoals);
  let myIterationInsults = myStarterInsults;
  console.log("starter insults: " + myStarterInsults);

  const phrasesToGenerateAtOnce =
    aMessagingFrequency == "daily"
      ? 20 + myStarterInsults.length // 1 month before re-generating insults
      : aMessagingFrequency == "weekly"
      ? 4 + myStarterInsults.length // 1 month before re-generating insults
      : 4 + myStarterInsults.length; // 4 months before re-generating insults
  var promptWithGoals = `Human: I need motivation to pursue my goals, but I'm not good at taking advice unless it's said harshly. Can you give me ${phrasesToGenerateAtOnce} creative, distinct specific phrases of advice to motivate me? Here's my problem: ${myUserGoals}. Please be vulgar`;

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
      const mySecondaryResponse = await retryAnthropicQuery(myMessages);
      const mySecondaryPiecesOfAdvice =
        parseAnthropicResponse(mySecondaryResponse);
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
