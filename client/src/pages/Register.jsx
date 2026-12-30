import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, Users, Settings } from "lucide-react";
import API from "../services/api";
import "../styles/Auth.css";

const DEPARTMENTS = ["Computer Engineering", "Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Electrical"];

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "student", department: "", branch: "", semester: "", division: "", batch: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.role === "faculty" && !form.department) {
      setError("Please select your department.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(API.register, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Registration failed");
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <div className="auth-header">
          <span>Timely</span>
          <h1>Create Account</h1>
          <p>Create your Timely account.</p>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="auth-group">
            <label>Account Role</label>
            <div className="auth-role-selector">
              <button type="button" className={`auth-role-button ${form.role === "student" ? "active" : ""}`} onClick={() => setForm((p) => ({ ...p, role: "student" }))}>
                <GraduationCap /> Student
              </button>
              <button type="button" className={`auth-role-button ${form.role === "faculty" ? "active" : ""}`} onClick={() => setForm((p) => ({ ...p, role: "faculty" }))}>
                <Users /> Faculty
              </button>
              <button type="button" className={`auth-role-button ${form.role === "admin" ? "active" : ""}`} onClick={() => setForm((p) => ({ ...p, role: "admin" }))}>
                <Settings /> Admin
              </button>
            </div>
          </div>

          <div className="auth-group">
            <label>Full Name</label>
            <input type="text" name="name" placeholder="Enter your name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="auth-row">
            <div className="auth-group">
              <label>Email Address</label>
              <input type="email" name="email" placeholder="Enter your email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="auth-group">
              <label>Phone Number</label>
              <input type="tel" name="phone" placeholder="10-digit phone (optional)" value={form.phone} onChange={handleChange} />
            </div>
          </div>

          {form.role === "faculty" && (
            <div className="auth-group">
              <label>Department *</label>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                required
                style={{ width: "100%", padding: "11px 14px", border: "1px solid #cbd5e1", borderRadius: "10px", background: "#f8fafc", color: "#0f172a", fontSize: "14px" }}
              >
                <option value="">Select your department</option>
                {DEPARTMENTS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
              </select>
            </div>
          )}
          {form.role === "student" && (
            <>
              <div className="auth-divider">Academic Details (Optional)</div>
              <div className="auth-row">
                <div className="auth-group">
                  <label>Branch</label>
                  <input type="text" name="branch" placeholder="e.g. CE" value={form.branch} onChange={handleChange} />
                </div>
                <div className="auth-group">
                  <label>Semester</label>
                  <input type="number" name="semester" min="1" max="8" placeholder="e.g. 6" value={form.semester} onChange={handleChange} />
                </div>
              </div>
              <div className="auth-row">
                <div className="auth-group">
                  <label>Division</label>
                  <input type="text" name="division" placeholder="e.g. B" value={form.division} onChange={handleChange} />
                </div>
                <div className="auth-group">
                  <label>Batch</label>
                  <input type="text" name="batch" placeholder="e.g. B3" value={form.batch} onChange={handleChange} />
                </div>
              </div>
            </>
          )}

          <div className="auth-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="Create a password" value={form.password} onChange={handleChange} required />
          </div>
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
        <div className="auth-footer">
          <span>Already have an account?</span>
          <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
