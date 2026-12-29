const express = require("express");

const { createUser, getUsers, getUserById, updateUser, deleteUser } = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { USER_ROLE } = require("../models/user");

const userRouter = express.Router();

userRouter.use(authMiddleware);
userRouter.use(authorizeRoles(USER_ROLE.ADMIN));

userRouter.post("/create", createUser);
userRouter.get("/", getUsers);
userRouter.get("/:userId", getUserById);
userRouter.put("/:userId", updateUser);
userRouter.delete("/:userId", deleteUser);

module.exports = userRouter;
