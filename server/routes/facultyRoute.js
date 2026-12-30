const express = require("express");
const router = express.Router();
const Faculty = require("../models/faculty");
const Announcement = require("../models/Announcement");

const formatFaculty = (doc) => ({
    facultyId: doc.facultyId,
    faculty_id: doc.facultyId,
    full_name: doc.name,
    name: doc.name,
    email: doc.email,
    phone: doc.phone || "",
    department: doc.department || "",
    role: doc.role,
    created_at: doc.createdAt,
    updated_at: doc.updatedAt
});

// GET /api/faculty/departments — distinct departments across Faculty collection
router.get("/departments", async (req, res) => {
    try {
        const departments = await Faculty.distinct("department", { department: { $exists: true, $ne: "" } });
        return res.json({ success: true, data: departments.sort() });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// GET /api/faculty/by-department?department=Computer%20Engineering
router.get("/by-department", async (req, res) => {
    try {
        const { department } = req.query;
        const filter = {};
        if (department && String(department).trim()) {
            const escaped = String(department).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.department = new RegExp(`^${escaped}$`, "i");
        }
        const docs = await Faculty.find(filter).select("-password").sort({ name: 1 });
        return res.json({ success: true, data: docs.map(formatFaculty) });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// GET /api/faculty/profile — logged-in faculty profile (Faculty collection only)
router.get("/profile", async (req, res) => {
    try {
        const facultyId = req.user.facultyId || req.user.id;
        const doc = await Faculty.findOne({ facultyId }).select("-password");
        if (!doc) return res.status(404).json({ success: false, message: "Faculty profile not found" });
        return res.json({ success: true, data: formatFaculty(doc) });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// PUT /api/faculty/profile — update editable fields (facultyId & role are immutable)
router.put("/profile", async (req, res) => {
    try {
        const { full_name, name, email, phone, department } = req.body || {};
        const updates = {};
        const resolvedName = full_name !== undefined ? full_name : name;
        if (resolvedName !== undefined) updates.name = String(resolvedName).trim();
        if (email !== undefined) updates.email = String(email).trim().toLowerCase();
        if (phone !== undefined) updates.phone = String(phone).trim();
        if (department !== undefined) updates.department = String(department).trim();

        const facultyId = req.user.facultyId || req.user.id;
        const doc = await Faculty.findOneAndUpdate(
            { facultyId },
            updates,
            { new: true, runValidators: true }
        ).select("-password");

        if (!doc) return res.status(404).json({ success: false, message: "Faculty profile not found" });
        return res.json({ success: true, message: "Profile updated successfully", data: formatFaculty(doc) });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// Faculty announcements (scoped to authorId = facultyId)
router.get("/announcements", async (req, res) => {
    try {
        const authorId = req.user.facultyId || req.user.id;
        const data = await Announcement.find({ authorId }).sort({ pinned: -1, createdAt: -1 });
        return res.json({ success: true, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.post("/announcements", async (req, res) => {
    try {
        const { title, content, type = "general", priority = "medium", tags = [], targetAudience = "all", pinned = false } = req.body || {};
        if (!title || !content) return res.status(400).json({ success: false, message: "Title and content are required" });

        const authorId = req.user.facultyId || req.user.id;
        const faculty = await Faculty.findOne({ facultyId: authorId }).select("name");
        const doc = await Announcement.create({
            title,
            content,
            type,
            priority,
            tags: Array.isArray(tags) ? tags : [],
            targetAudience,
            pinned: Boolean(pinned),
            authorId,
            authorName: faculty?.name || "",
            authorRole: "faculty"
        });
        return res.status(201).json({ success: true, data: doc });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.put("/announcements/:id", async (req, res) => {
    try {
        const authorId = req.user.facultyId || req.user.id;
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

        const doc = await Announcement.findOneAndUpdate(
            { _id: req.params.id, authorId },
            updates,
            { new: true, runValidators: true }
        );
        if (!doc) return res.status(404).json({ success: false, message: "Announcement not found" });
        return res.json({ success: true, data: doc });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.delete("/announcements/:id", async (req, res) => {
    try {
        const authorId = req.user.facultyId || req.user.id;
        const doc = await Announcement.findOneAndDelete({ _id: req.params.id, authorId });
        if (!doc) return res.status(404).json({ success: false, message: "Announcement not found" });
        return res.json({ success: true, message: "Announcement deleted successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
