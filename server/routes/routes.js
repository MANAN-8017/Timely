const express = require("express");
const routes = express.Router();

const authRouter = require("./authRoute");
const userRouter = require("./userRoute");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { USER_ROLE } = require("../models/user");
const profileRouter = require("./profileRoute");
const announcementRouter = require("./announcementRoute");
const facultyRouter = require("./facultyRoute");
const timetableRouter = require("./timetableRoute");
const timetableGeneratorRouter = require("./timetableGeneratorRoute");
const timetableApiRouter = require("./timetableApiRoute");

routes.use("/auth", authRouter);
routes.use("/users", userRouter);
routes.use("/profile", authMiddleware, profileRouter);
routes.use("/announcements", authMiddleware, announcementRouter);
routes.use("/faculty", authMiddleware, authorizeRoles(USER_ROLE.FACULTY, USER_ROLE.ADMIN), facultyRouter);
routes.use("/timetable", authMiddleware, timetableRouter);
routes.use("/timetableGenerator", authMiddleware, authorizeRoles(USER_ROLE.ADMIN), timetableGeneratorRouter);
routes.use("/timetableApi", authMiddleware, authorizeRoles(USER_ROLE.ADMIN), timetableApiRouter);

// Health route registration
const fs = require("node:fs");
const path = require("node:path");
const healthRoutePath = path.join(__dirname, "health.js");
const healthControllerPath = path.join(__dirname, "../controllers/healthController.js");

if (fs.existsSync(healthRoutePath) && fs.existsSync(healthControllerPath)) {
    const healthRouter = require("./health");
    routes.use("/health", healthRouter);
    console.log("Health route registered: /api/health");
} else {
    console.log("Health route skipped: required files not found");
}

module.exports = routes;
