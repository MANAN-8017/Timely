const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const announcementSchema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        content: { type: String, required: true, trim: true },
        type: {
            type: String,
            enum: ["general", "academic", "facility", "event", "emergency"],
            default: "general"
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high", "urgent"],
            default: "medium"
        },
        tags: { type: [String], default: [] },
        authorId: { type: String, required: true, index: true },
        authorName: { type: String, default: "" },
        authorRole: { type: String, default: "faculty" },
        targetAudience: {
            type: String,
            enum: ["all", "students", "faculty"],
            default: "all"
        },
        pinned: { type: Boolean, default: false },
        published: { type: Boolean, default: true }
    },
    { timestamps: true }
);

const Announcement = model("Announcement", announcementSchema);

module.exports = Announcement;
