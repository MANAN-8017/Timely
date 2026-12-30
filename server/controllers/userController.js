const { Admin, Faculty, Student, USER_ROLE, getModelByRole, getConfigById, formatAccount } = require("../models/user");
const { generateIdByRole } = require("../services/idService");
const { hashPassword } = require("../services/validationService");

const createUser = async (req, res) => {
    try {
        const { name, email, phone, password, role = USER_ROLE.STUDENT, department, branch, semester, division, batch } = req.body || {};
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required" });
        }

        const cfg = getModelByRole(role);
        if (!cfg) return res.status(400).json({ message: "Invalid role" });
        if (role === USER_ROLE.FACULTY && (!department || !String(department).trim())) {
            return res.status(400).json({ message: "Department is required for faculty" });
        }

        const roleId = await generateIdByRole(role);
        const hashedPassword = await hashPassword(password);
        const doc = { [cfg.idField]: roleId, name, email, phone, password: hashedPassword };

        if (role === USER_ROLE.FACULTY) {
            doc.department = String(department).trim();
        } else if (role === USER_ROLE.STUDENT) {
            if (branch !== undefined) doc.branch = branch;
            if (semester !== undefined && semester !== "") doc.semester = Number(semester);
            if (division !== undefined) doc.division = division;
            if (batch !== undefined) doc.batch = batch;
        }

        const created = await cfg.Model.create(doc);
        return res.status(201).json(formatAccount(created));
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const getUsers = async (req, res) => {
    try {
        const { role } = req.query;
        if (role) {
            const cfg = getModelByRole(role);
            if (!cfg) return res.status(400).json({ message: "Invalid role filter" });
            const docs = await cfg.Model.find().select("-password");
            return res.status(200).json(docs.map(formatAccount));
        }

        const [admins, faculty, students] = await Promise.all([
            Admin.find().select("-password"),
            Faculty.find().select("-password"),
            Student.find().select("-password")
        ]);
        return res.status(200).json([...admins, ...faculty, ...students].map(formatAccount));
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const getUserById = async (req, res) => {
    try {
        const cfg = getConfigById(req.params.id);
        if (!cfg) return res.status(404).json({ message: "Account not found (expected ADM-, FAC-, or STU- ID)" });

        const doc = await cfg.Model.findOne({ [cfg.idField]: req.params.id }).select("-password");
        if (!doc) return res.status(404).json({ message: "Account not found" });
        return res.status(200).json(formatAccount(doc));
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateUser = async (req, res) => {
    try {
        const cfg = getConfigById(req.params.id);
        if (!cfg) return res.status(404).json({ message: "Account not found (expected ADM-, FAC-, or STU- ID)" });

        const { name, email, phone, password, department, branch, semester, division, batch } = req.body || {};
        const updates = {};
        if (name !== undefined) updates.name = name;
        if (email !== undefined) updates.email = email;
        if (phone !== undefined) updates.phone = phone;
        if (password !== undefined) updates.password = await hashPassword(password);

        if (cfg.role === USER_ROLE.FACULTY && department !== undefined) {
            updates.department = department;
        }
        if (cfg.role === USER_ROLE.STUDENT) {
            if (branch !== undefined) updates.branch = branch;
            if (semester !== undefined && semester !== "") updates.semester = Number(semester);
            if (division !== undefined) updates.division = division;
            if (batch !== undefined) updates.batch = batch;
        }

        const doc = await cfg.Model.findOneAndUpdate(
            { [cfg.idField]: req.params.id },
            updates,
            { new: true, runValidators: true }
        ).select("-password");

        if (!doc) return res.status(404).json({ message: "Account not found" });
        return res.status(200).json(formatAccount(doc));
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const deleteUser = async (req, res) => {
    try {
        const cfg = getConfigById(req.params.id);
        if (!cfg) return res.status(404).json({ message: "Account not found (expected ADM-, FAC-, or STU- ID)" });

        const doc = await cfg.Model.findOneAndDelete({ [cfg.idField]: req.params.id }).select("-password");
        if (!doc) return res.status(404).json({ message: "Account not found" });
        return res.status(200).json({ message: "Account deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = { createUser, getUsers, getUserById, updateUser, deleteUser };
