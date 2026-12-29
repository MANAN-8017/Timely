const User = require("../models/user");
const { generateUserId } = require("../services/idService");
const { hashPassword } = require("../services/validationService");

const sanitizeUser = (user) => {
    const obj = user.toObject ? user.toObject() : { ...user };
    delete obj.password;
    return obj;
};

const createUser = async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required"
            });
        }

        const userId = await generateUserId();
        const hashedPassword = await hashPassword(password);

        const user = await User.create({
            userId,
            name,
            email,
            phone,
            password: hashedPassword,
            ...(role && { role })
        });

        res.status(201).json(sanitizeUser(user));
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await User.findOne({
            userId: req.params.userId
        }).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body || {};
        const updates = {};

        if (name !== undefined) updates.name = name;
        if (email !== undefined) updates.email = email;
        if (phone !== undefined) updates.phone = phone;
        if (password !== undefined) {
            updates.password = await hashPassword(password);
        }

        const user = await User.findOneAndUpdate(
            {
                userId: req.params.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await User.findOneAndDelete({
            userId: req.params.userId
        }).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = { createUser, getUsers, getUserById, updateUser, deleteUser };
