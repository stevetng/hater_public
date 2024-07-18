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
// #endregion

module.exports = router;
