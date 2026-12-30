const Admin = require("./admin");
const Faculty = require("./faculty");
const Student = require("./student");

const USER_ROLE = Object.freeze({
    ADMIN: "admin",
    FACULTY: "faculty",
    STUDENT: "student"
});

const ROLE_CONFIG = {
    [USER_ROLE.ADMIN]: { Model: Admin, idField: "adminId", prefix: "ADM" },
    [USER_ROLE.FACULTY]: { Model: Faculty, idField: "facultyId", prefix: "FAC" },
    [USER_ROLE.STUDENT]: { Model: Student, idField: "studentId", prefix: "STU" }
};

const getModelByRole = (role) => ROLE_CONFIG[role] || null;

const getConfigById = (id) => {
    const str = String(id || "").toUpperCase();
    if (str.startsWith("ADM-")) return { role: USER_ROLE.ADMIN, ...ROLE_CONFIG.admin };
    if (str.startsWith("FAC-")) return { role: USER_ROLE.FACULTY, ...ROLE_CONFIG.faculty };
    if (str.startsWith("STU-")) return { role: USER_ROLE.STUDENT, ...ROLE_CONFIG.student };
    return null;
};

const getAccountId = (doc) => doc?.adminId || doc?.facultyId || doc?.studentId || null;

// Strictly returns only the attributes belonging to that role (no cross-role leakage, no userId)
const formatAccount = (doc) => {
    if (!doc) return null;
    const base = {
        name: doc.name,
        email: doc.email,
        phone: doc.phone || "",
        role: doc.role,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt
    };

    if (doc.role === USER_ROLE.ADMIN) {
        return { adminId: doc.adminId, ...base };
    }
    if (doc.role === USER_ROLE.FACULTY) {
        return { facultyId: doc.facultyId, ...base, department: doc.department || "" };
    }
    return {
        studentId: doc.studentId,
        ...base,
        branch: doc.branch || "",
        semester: doc.semester ?? null,
        division: doc.division || "",
        batch: doc.batch || ""
    };
};

// Backwards-compatible exports for any file still importing models/user
module.exports = { Admin, Faculty, Student, USER_ROLE, ROLE_CONFIG, getModelByRole, getConfigById, getAccountId, formatAccount };