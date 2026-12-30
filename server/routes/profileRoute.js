const express = require("express");
const router = express.Router();
const { USER_ROLE, getModelByRole, formatAccount } = require("../models/user");

const toProfile = (doc) => {
    const formatted = formatAccount(doc);
    const [firstName = "", ...rest] = (doc.name || "").trim().split(/\s+/);
    return {
        ...formatted,
        first_name: firstName,
        last_name: rest.join(" ")
    };
};

// Get current account's profile from its own role collection
router.get("/me", async (req, res) => {
    try {
        const cfg = getModelByRole(req.user.role);
        if (!cfg) return res.status(401).json({ success: false, message: "Invalid account role" });

        const accountId = req.user[cfg.idField] || req.user.id;
        const doc = await cfg.Model.findOne({ [cfg.idField]: accountId }).select("-password");
        if (!doc) return res.status(404).json({ success: false, message: "Account not found" });
        return res.json({ success: true, message: "Profile retrieved", profile: toProfile(doc) });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
});

// Update ONLY the editable attributes allowed for this role (IDs & role are immutable)
router.put("/me", async (req, res) => {
    try {
        const cfg = getModelByRole(req.user.role);
        if (!cfg) return res.status(401).json({ success: false, message: "Invalid account role" });

        const { name, first_name, last_name, email, phone, department, branch, semester, division, batch } = req.body || {};
        const updates = {};
        const resolvedName = name !== undefined ? name : [first_name, last_name].filter(Boolean).join(" ").trim();
        if (resolvedName) updates.name = String(resolvedName).trim();
        if (email !== undefined) updates.email = String(email).trim().toLowerCase();
        if (phone !== undefined) updates.phone = String(phone).trim();

        if (cfg.role === USER_ROLE.FACULTY && department !== undefined) {
            updates.department = String(department).trim();
        }
        if (cfg.role === USER_ROLE.STUDENT) {
            if (branch !== undefined) updates.branch = String(branch).trim();
            if (semester !== undefined && semester !== "") updates.semester = Number(semester);
            if (division !== undefined) updates.division = String(division).trim();
            if (batch !== undefined) updates.batch = String(batch).trim();
        }

        const accountId = req.user[cfg.idField] || req.user.id;
        const doc = await cfg.Model.findOneAndUpdate(
            { [cfg.idField]: accountId },
            updates,
            { new: true, runValidators: true }
        ).select("-password");

        if (!doc) return res.status(404).json({ success: false, message: "Account not found" });
        return res.json({ success: true, message: "Profile updated successfully", profile: toProfile(doc) });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
