import { useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const SUGGESTIONS = [
  "Java", "Python", "C", "C++", "JavaScript", "React", "Node.js", "MongoDB",
  "UI/UX Design", "Graphic Design", "Video Editing", "Public Speaking", "Data Structures",
];

export default function AddSkills() {
  const { user, setUser } = useAuth();
  const [type, setType] = useState("offered");
  const [skill, setSkill] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const addSkill = async (name) => {
    setError("");
    setSuccess("");
    try {
      const { data } = await API.post("/users/skills", { type, skill: name });
      setUser(data);
      setSkill("");
      setSuccess(`${name} added`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not add skill");
    }
  };

  const removeSkill = async (skillType, name) => {
    setError("");
    setSuccess("");
    try {
      const { data } = await API.delete("/users/skills", { data: { type: skillType, skill: name } });
      setUser(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not remove skill");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (skill.trim()) addSkill(skill.trim());
  };

  // Search: suggestions matching what you typed
  const filtered = SUGGESTIONS.filter((s) => s.toLowerCase().includes(skill.toLowerCase()));

  return (
    <div className="container">
      <div className="card">
        <h2>Manage skills</h2>
        {error && <div className="error-msg" style={{ marginTop: 12 }}>{error}</div>}
        {success && <div className="success-msg" style={{ marginTop: 12 }}>{success}</div>}

        <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          <div className="form-group">
            <label>I want to add a skill I...</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="offered">can teach</option>
              <option value="wanted">want to learn</option>
            </select>
          </div>
          <div className="form-group">
            <label>Search or type a skill</label>
            <input value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="e.g. React" />
          </div>
          <button className="btn btn-primary">Add skill</button>
        </form>

        <h4 style={{ marginTop: 20 }}>Suggestions (click to add)</h4>
        <div>
          {filtered.length === 0 && <span style={{ color: "#6b7280" }}>No suggestions, press Add skill to add your own.</span>}
          {filtered.map((s) => (
            <button key={s} type="button" className="tag" style={{ border: "none", cursor: "pointer" }} onClick={() => addSkill(s)}>
              + {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid" style={{ marginTop: 20 }}>
        <div className="card">
          <h3>Skills I can teach ({user.skillsOffered.length})</h3>
          {user.skillsOffered.length === 0 && <p>None yet.</p>}
          {user.skillsOffered.map((s) => (
            <span key={s} className="tag tag-green">
              {s}{" "}
              <button onClick={() => removeSkill("offered", s)} style={{ border: "none", background: "none", cursor: "pointer", fontWeight: 700 }}>×</button>
            </span>
          ))}
        </div>
        <div className="card">
          <h3>Skills I want to learn ({user.skillsWanted.length})</h3>
          {user.skillsWanted.length === 0 && <p>None yet.</p>}
          {user.skillsWanted.map((s) => (
            <span key={s} className="tag">
              {s}{" "}
              <button onClick={() => removeSkill("wanted", s)} style={{ border: "none", background: "none", cursor: "pointer", fontWeight: 700 }}>×</button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}