const jwt = require("jsonwebtoken");
const { getModelByRole, getAccountId } = require("../models/user");

const generateToken = (account) => {
    const cfg = getModelByRole(account.role);
    const accountId = getAccountId(account);
    const payload = {
        id: accountId,
        email: account.email,
        role: account.role,
        ...(cfg ? { [cfg.idField]: accountId } : {})
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    });
};

module.exports = { generateToken };
