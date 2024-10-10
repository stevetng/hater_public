"use strict";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

var ConversationSchema = new Schema({
  username: String,
  phone: String,
  messages: [{ content: String, createdAt: Date, sentBy: String }],
});

module.exports = mongoose.model("Conversation", ConversationSchema);
