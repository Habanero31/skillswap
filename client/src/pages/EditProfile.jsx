import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name || "",
    college: user.college || "",
    department: user.department || "",
    academicYear: user.academicYear || "",
    bio: user.bio || "",
    profilePicture: user.profilePicture || "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await API.put("/users/profile", form);
      setUser(data);
      navigate("/profile");
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card form-card">
        <h2>Edit profile</h2>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>College</label>
            <input name="college" value={form.college} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Department</label>
            <input name="department" value={form.department} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Academic year</label>
            <select name="academicYear" value={form.academicYear} onChange={handleChange}>
              <option value="">Select</option>
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>4th Year</option>
            </select>
          </div>
          <div className="form-group">
            <label>Profile picture URL (optional)</label>
            <input name="profilePicture" value={form.profilePicture} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Bio (max 300 characters)</label>
            <textarea name="bio" rows="4" maxLength="300" value={form.bio} onChange={handleChange} />
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}