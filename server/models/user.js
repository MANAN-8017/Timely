
const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const USER_ROLE = Object.freeze({
    ADMIN: "admin",
    FACULTY: "faculty",
    STUDENT: "student"
});

const userSchema = new Schema(
    {
        userId: {
            type: String,
            unique: true,
            required: true,
            index: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: Object.values(USER_ROLE),
            default: USER_ROLE.STUDENT,
            required: true
        }
    },
    {
        timestamps: true
    }
);

const User = model("User", userSchema);

module.exports = User;
module.exports.USER_ROLE = USER_ROLE;