const express = require("express");
const router = express.Router();
const User = require("../models/user");

// Get current user profile (authMiddleware is applied in routes.js)
router.get("/me", async (req, res) => {
    try {
        const user = await User.findOne({ userId: req.user.userId }).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json({
            message: "Profile endpoint working",
            profile: user
        });
    } catch (error) {
        console.error("Profile error:", error);
        return res.status(500).json({ error: error.message });
    }
});

// Update current user profile
router.put("/me", async (req, res) => {
    try {
        const { name, first_name, last_name, email, phone } = req.body || {};
        const updates = {};

        const resolvedName =
            name !== undefined
                ? name
                : [first_name, last_name].filter(Boolean).join(" ").trim();

        if (resolvedName) updates.name = resolvedName;
        if (email !== undefined) updates.email = email;
        if (phone !== undefined) updates.phone = phone;

        const user = await User.findOneAndUpdate(
            { userId: req.user.userId },
            updates,
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json({
            message: "Profile updated successfully",
            profile: user
        });
    } catch (error) {
        console.error("Profile update error:", error);
        return res.status(500).json({ error: error.message });
    }
});

module.exports = router;
