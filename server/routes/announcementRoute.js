const express = require("express");
const router = express.Router();
const Announcement = require("../models/Announcement");

router.get("/test", (req, res) => {
    res.json({ success: true, message: "Announcement routes are working!", route: "/api/announcements/test" });
});

router.get("/", async (req, res) => {
    try {
        const { limit = 20, offset = 0, type, targetAudience } = req.query;
        const filter = {};
        if (type) filter.type = type;
        if (targetAudience) filter.targetAudience = { $in: [targetAudience, "all"] };

        const [data, total] = await Promise.all([
            Announcement.find(filter).sort({ pinned: -1, createdAt: -1 }).skip(Number(offset) || 0).limit(Number(limit) || 20),
            Announcement.countDocuments(filter)
        ]);

        return res.json({
            success: true,
            message: "Announcements retrieved successfully",
            data,
            pagination: { limit: Number(limit) || 20, offset: Number(offset) || 0, total }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Error retrieving announcements", error: error.message });
    }
});

router.get("/type/:type", async (req, res) => {
    try {
        const { type } = req.params;
        const { limit = 20 } = req.query;
        const data = await Announcement.find({ type }).sort({ pinned: -1, createdAt: -1 }).limit(Number(limit) || 20);
        return res.json({ success: true, message: `${type} announcements retrieved successfully`, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Error retrieving announcements by type", error: error.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const doc = await Announcement.findById(req.params.id);
        if (!doc) return res.status(404).json({ success: false, message: "Announcement not found" });
        return res.json({ success: true, message: "Announcement retrieved successfully", data: doc });
    } catch (error) {
        return res.status(400).json({ success: false, message: "Invalid announcement ID", error: error.message });
    }
});

router.post("/", async (req, res) => {
    try {
        const { title, content, type = "general", priority = "medium", tags = [], targetAudience = "all", pinned = false } = req.body || {};
        if (!title || !content) {
            return res.status(400).json({ success: false, message: "Title and content are required" });
        }

        const doc = await Announcement.create({
            title,
            content,
            type,
            priority,
            tags: Array.isArray(tags) ? tags : [],
            targetAudience,
            pinned: Boolean(pinned),
            authorId: req.user?.id || req.user?.facultyId || req.user?.adminId || req.user?.studentId || "unknown",
            authorRole: req.user?.role || "faculty"
        });

        return res.status(201).json({ success: true, message: "Announcement created successfully", data: doc });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Error creating announcement", error: error.message });
    }
});

router.put("/:id", async (req, res) => {
    try {
        const { title, content, type, priority, tags, targetAudience, pinned, published } = req.body || {};
        const updates = {};
        if (title !== undefined) updates.title = title;
        if (content !== undefined) updates.content = content;
        if (type !== undefined) updates.type = type;
        if (priority !== undefined) updates.priority = priority;
        if (tags !== undefined) updates.tags = tags;
        if (targetAudience !== undefined) updates.targetAudience = targetAudience;
        if (pinned !== undefined) updates.pinned = pinned;
        if (published !== undefined) updates.published = published;

        const doc = await Announcement.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
        if (!doc) return res.status(404).json({ success: false, message: "Announcement not found" });
        return res.json({ success: true, message: "Announcement updated successfully", data: doc });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Error updating announcement", error: error.message });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const doc = await Announcement.findByIdAndDelete(req.params.id);
        if (!doc) return res.status(404).json({ success: false, message: "Announcement not found" });
        return res.json({ success: true, message: "Announcement deleted successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Error deleting announcement", error: error.message });
    }
});

module.exports = router;
