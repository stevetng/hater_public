"use strict";
const router = require("express").Router();
const user = require("./controllers/user");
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

router.route("/sms").post((req, res) => {
  console.log(req.body.Body);
  console.log(req.body);
  const twilioMessageResponse = new twilio.twiml.MessagingResponse();
  const receivedMessage = req.body.Body;

  if (receivedMessage.toLowerCase() == "stop") {
    twilioMessageResponse.message("Ack, you've been unsubscribed");
  } else {
    twilioMessageResponse.message("Sorry, didn't get that");
  }

  res.writeHead(200, { "Content-Type": "text/xml" });
  res.end("<Response><Message>yo</Message></Response>");
});
// #endregion

module.exports = router;
