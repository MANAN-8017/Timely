const { Admin, Faculty, Student, USER_ROLE, getModelByRole, formatAccount } = require("../models/user");
const { generateIdByRole } = require("../services/idService");
const { generateToken } = require("../services/authService");
const { validateName, validateEmail, validatePhone, validatePassword, validateUserPassword, hashPassword } = require("../services/validationService");

const login = async (req, res) => {
    try {
        const { email, password, role } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        let account = null;

        if (role) {
            const cfg = getModelByRole(role);
            if (!cfg) {
                return res.status(400).json({ success: false, message: "Invalid role specified" });
            }
            // Query ONLY the selected role's collection
            account = await cfg.Model.findOne({ email: normalizedEmail });
        } else {
            // Fallback when role is omitted by an API client
            account =
                (await Admin.findOne({ email: normalizedEmail })) ||
                (await Faculty.findOne({ email: normalizedEmail })) ||
                (await Student.findOne({ email: normalizedEmail }));
        }

        if (!account) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const validPassword = await validateUserPassword(password, account.password);
        if (!validPassword.success) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const token = generateToken(account);
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: formatAccount(account)
        });
    } catch {
        return res.status(500).json({ success: false, message: "Failed to login user" });
    }
};

const register = async (req, res) => {
    try {
        const { name, email, phone, password, role, department, branch, semester, division, batch } = req.body || {};

        const validations = [validateName(name), validateEmail(email), validatePhone(phone), validatePassword(password)];
        for (const validation of validations) {
            if (!validation.success) {
                return res.status(400).json({ success: false, message: validation.message });
            }
        }

        const normalizedRole = role && Object.values(USER_ROLE).includes(role) ? role : USER_ROLE.STUDENT;
        const cfg = getModelByRole(normalizedRole);

        if (normalizedRole === USER_ROLE.FACULTY && (!department || !String(department).trim())) {
            return res.status(400).json({ success: false, message: "Department is required for faculty accounts" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        // Check ONLY the target role's collection
        const existing = await cfg.Model.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ success: false, message: `Email already registered as ${normalizedRole}` });
        }

        const hashPass = await hashPassword(password);
        const roleId = await generateIdByRole(normalizedRole);

        const doc = {
            [cfg.idField]: roleId,
            name: name.trim(),
            email: normalizedEmail,
            ...(phone && String(phone).trim() ? { phone: String(phone).trim() } : {}),
            password: hashPass
        };

        if (normalizedRole === USER_ROLE.FACULTY) {
            doc.department = String(department).trim();
        } else if (normalizedRole === USER_ROLE.STUDENT) {
            doc.branch = branch ? String(branch).trim() : "";
            if (semester !== undefined && semester !== "") doc.semester = Number(semester);
            doc.division = division ? String(division).trim() : "";
            doc.batch = batch ? String(batch).trim() : "";
        }

        const created = await cfg.Model.create(doc);
        return res.status(201).json({
            success: true,
            message: `${normalizedRole} registered successfully`,
            user: formatAccount(created)
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const me = async (req, res) => {
    try {
        const cfg = getModelByRole(req.user.role);
        if (!cfg) {
            return res.status(401).json({ success: false, message: "Invalid account role" });
        }
        const accountId = req.user[cfg.idField] || req.user.id;
        const account = await cfg.Model.findOne({ [cfg.idField]: accountId }).select("-password");
        if (!account) {
            return res.status(404).json({ success: false, message: "Account not found" });
        }
        return res.status(200).json({ success: true, user: formatAccount(account) });
    } catch {
        return res.status(500).json({ success: false, message: "Failed to fetch account" });
    }
};

module.exports = { login, register, me };
