const express = require("express");

const { login, register, me } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const authRouter = express.Router();

authRouter.post("/login", login);
authRouter.post("/register", register);
authRouter.get("/me", authMiddleware, me);

module.exports = authRouter;