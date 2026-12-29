const User = require("../models/user");
const { generateUserId } = require("../services/idService");
const { generateToken } = require("../services/authService");
const {
    validateName,
    validateEmail,
    validatePhone,
    validatePassword,
    validateUserPassword,
    hashPassword
} = require("../services/validationService");

const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const validPassword = await validateUserPassword(password, user.password);

        if (!validPassword.success) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                userId: user.userId,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Failed to login user"
        });
    }
};

const register = async (req, res) => {
    try {
        const { name, email, phone, role, password } = req.body || {};

        const validations = [
            validateName(name),
            validateEmail(email),
            validatePhone(phone),
            validatePassword(password)
        ];

        for (const validation of validations) {
            if (!validation.success) {
                return res.status(400).json({
                    success: false,
                    message: validation.message
                });
            }
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashPass = await hashPassword(password);
        const userId = await generateUserId();

        const user = await User.create({
            userId,
            name: name.trim(),
            email: normalizedEmail,
            phone: phone ? String(phone).trim() : undefined,
            role: role || USER_ROLE.USER,
            password: hashPass
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                userId: user.userId,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const me = async (req, res) => {
    try {
        const user = await User.findOne({
            userId: req.user.userId
        }).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch user"
        });
    }
};

module.exports = { login, register, me };
