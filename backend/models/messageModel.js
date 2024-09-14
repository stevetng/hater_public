"use strict";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

var MessageSchema = new Schema({
  username: String,
  phone: String,
  content: String,
  deliveryDate: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Message", MessageSchema);
