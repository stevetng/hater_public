"use strict";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

var UserSchema = new Schema({
  name: String,
  email: String,
  phone: String,
  active: Boolean,
  sends: Number,
  topics: [String],
  createdAt: { type: Date, default: Date.now },
  activePeriods: [{ start: Date, end: Date }],
});

module.exports = mongoose.model("User", UserSchema);
