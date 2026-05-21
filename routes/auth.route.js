const express = require("express");
const { signup, login } = require("../controllers/auth.controller");

const router = express.Router();

router.post("/signup/admin", signup("admin"));
router.post("/signup", signup("user"));
router.post("/login", login);

module.exports = router;
