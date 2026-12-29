const bcrypt = require("bcryptjs");

const validateName = (name) => {
    if (typeof name !== "string") {
        return { success: false, message: "Name is required" };
    }
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 50) {
        return { success: false, message: "Name must be between 2 and 50 characters" };
    }
    const nameRegex = /^[A-Za-z' -]+$/;
    const isValid = nameRegex.test(trimmedName);
    return { success: isValid, message: isValid ? "Valid name" : "Invalid name" };
};

const validateEmail = (email) => {
    if (typeof email !== "string" || !email.trim()) {
        return { success: false, message: "Email is required" };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email.trim());
    return { success: isValid, message: isValid ? "Valid email" : "Invalid email" };
};

const validatePhone = (phone) => {
    if (phone === undefined || phone === null || String(phone).trim() === "") {
        return { success: true, message: "Phone omitted" };
    }
    const phoneRegex = /^(?:\+91[- ]?)?[6-9]\d{9}$/;
    const isValid = phoneRegex.test(String(phone).trim());
    return { success: isValid, message: isValid ? "Valid phone number" : "Invalid phone number" };
};

const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
};

const validatePassword = (password) => {
    if (typeof password !== "string" || password.length < 4) {
        return { success: false, message: "Password must be at least 4 characters" };
    }
    return { success: true, message: "Valid password" };
};

const validateUserPassword = async (password, hashPass) => {
    if (typeof password !== "string" || !hashPass) {
        return { success: false, message: "Incorrect password" };
    }
    const isValid = await bcrypt.compare(password, hashPass);
    return { success: isValid, message: isValid ? "Correct password" : "Incorrect password" };
};

module.exports = {
    validateName,
    validateEmail,
    validatePhone,
    hashPassword,
    validatePassword,
    validateUserPassword
};
