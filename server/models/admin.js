const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const adminSchema = new Schema(
    {
        adminId: { type: String, unique: true, required: true, index: true },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phone: { type: String, trim: true },
        password: { type: String, required: true },
        role: { type: String, enum: ["admin"], default: "admin", immutable: true, required: true }
    },
    { timestamps: true }
);

module.exports = model("Admin", adminSchema);
