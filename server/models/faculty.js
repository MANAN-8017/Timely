const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const facultySchema = new Schema(
    {
        facultyId: { type: String, unique: true, required: true, index: true },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phone: { type: String, trim: true },
        password: { type: String, required: true },
        role: { type: String, enum: ["faculty"], default: "faculty", immutable: true, required: true },
        department: { type: String, required: true, trim: true, index: true }
    },
    { timestamps: true }
);

module.exports = model("Faculty", facultySchema);
