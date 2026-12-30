import React, { useState } from "react";
import { User, Eye, EyeOff, RefreshCw, GraduationCap, Users, Settings } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api.js";
import "../styles/Auth.css";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        role: "student"
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(API.login, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Login failed");
            }

            const loggedInUser = await login(data.token);
            const rolePath =
                loggedInUser?.role === "admin"
                    ? "/admin/dashboard"
                    : loggedInUser?.role === "faculty"
                        ? "/faculty/dashboard"
                        : "/student/dashboard";
            navigate(rolePath, { replace: true });
        } catch (error) {
            console.error("Login error:", error);
            setError(error.message || "Unable to login. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="auth-logo">
                    <div className="auth-logo-icon">
                        <User />
                    </div>
                </div>

                {/* <div className="auth-header">
                    <span>Timely</span>
                    <h1>Welcome Back</h1>
                    <p>Sign in to manage schedules and academic timetables.</p>
                </div> */}

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="auth-group">
                        <div className="auth-role-selector">
                            {["student", "faculty", "admin"].map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    className={`auth-role-button ${formData.role === role ? "active" : ""}`}
                                    onClick={() => setFormData({ ...formData, role })}
                                >
                                    {role === "student" && <GraduationCap />}
                                    {role === "faculty" && <Users />}
                                    {role === "admin" && <Settings />}
                                    <span>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="auth-group">
                        <label htmlFor="email">Email Address</label>

                        <div className="auth-input-wrapper">
                            <User className="auth-input-icon" />

                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="auth-group">
                        <label htmlFor="password">Password</label>

                        <div className="auth-input-wrapper">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff /> : <Eye />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <RefreshCw className="auth-loading-icon" />
                                Signing In...
                            </>
                        ) : (
                            `Sign In as ${formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}`
                        )}
                    </button>

                </form>

                <div className="auth-footer">
                    <span>Don't have an account?</span>
                    <Link to="/register">Create Account</Link>
                </div>

            </div>
        </div>
    );
}

export default Login;