const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const studentSchema = new Schema(
    {
        studentId: { type: String, unique: true, required: true, index: true },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phone: { type: String, trim: true },
        password: { type: String, required: true },
        role: { type: String, enum: ["student"], default: "student", immutable: true, required: true },
        branch: { type: String, trim: true, default: "" },
        semester: { type: Number },
        division: { type: String, trim: true, default: "" },
        batch: { type: String, trim: true, default: "" }
    },
    { timestamps: true }
);

module.exports = model("Student", studentSchema);
