const Counter = require("../models/counter");

const generateId = async (entity, prefix, digits) => {
    const counter = await Counter.findOneAndUpdate(
        { _id: entity },
        { $inc: { sequence: 1 } },
        { returnDocument: "after", upsert: true }
    );
    const sequenceNumber = counter.sequence.toString().padStart(digits, "0");
    return `${prefix}-${sequenceNumber}`;
};

const generateAdminId = async () => generateId("admin", "ADM", 3);
const generateFacultyId = async () => generateId("faculty", "FAC", 3);
const generateStudentId = async () => generateId("student", "STU", 3);

const generateIdByRole = async (role) => {
    if (role === "admin") return generateAdminId();
    if (role === "faculty") return generateFacultyId();
    return generateStudentId();
};

module.exports = { generateAdminId, generateFacultyId, generateStudentId, generateIdByRole };
