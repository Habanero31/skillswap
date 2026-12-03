import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function StudentCard({ student, match }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [offered, setOffered] = useState(match?.canTeach?.[0] || user.skillsOffered[0] || "");
  const [requested, setRequested] = useState(match?.canLearn?.[0] || student.skillsOffered[0] || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sending, setSending] = useState(false);

  const canRequest = user.skillsOffered.length > 0 && student.skillsOffered.length > 0;

  const send = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSending(true);
    try {
      await API.post("/requests", {
        receiverId: student._id,
        offeredSkill: offered,
        requestedSkill: requested,
        message,
      });
      setSuccess("Request sent!");
      setOpen(false);
      setMessage("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send request");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="card">
      <div className="row">
        <h3>{student.name}</h3>
        {match && <span className="badge status-accepted">{match.score}% match</span>}
      </div>
      <p style={{ color: "#6b7280", margin: "4px 0 8px" }}>
        {[student.department, student.academicYear].filter(Boolean).join(" · ") || "No details"}
      </p>
      <p style={{ marginBottom: 10 }}>{student.bio || "No bio."}</p>

      <strong>Offers:</strong>
      <div>
        {student.skillsOffered.length
          ? student.skillsOffered.map((s) => <span key={s} className="tag tag-green">{s}</span>)
          : " None"}
      </div>
      <strong>Wants:</strong>
      <div>
        {student.skillsWanted.length
          ? student.skillsWanted.map((s) => <span key={s} className="tag">{s}</span>)
          : " None"}
      </div>

      {match && (
        <div style={{ marginTop: 10, background: "#f5f3ff", padding: 10, borderRadius: 8 }}>
          <div>📘 You can learn: <strong>{match.canLearn.join(", ")}</strong></div>
          <div>🎓 You can teach: <strong>{match.canTeach.join(", ")}</strong></div>
        </div>
      )}

      {error && <div className="error-msg" style={{ marginTop: 10 }}>{error}</div>}
      {success && <div className="success-msg" style={{ marginTop: 10 }}>{success}</div>}

      <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Link to={`/profile/${student._id}`} className="btn btn-outline btn-sm">View profile</Link>
        <button
          className="btn btn-primary btn-sm"
          disabled={!canRequest}
          title={canRequest ? "" : "Both of you need at least one offered skill"}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Send request"}
        </button>
      </div>

      {open && (
        <form onSubmit={send} style={{ marginTop: 12 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>I will teach</label>
          <select className="small-input" value={offered} onChange={(e) => setOffered(e.target.value)}>
            {user.skillsOffered.map((s) => <option key={s}>{s}</option>)}
          </select>
          <label style={{ fontSize: 13, fontWeight: 600 }}>I want to learn</label>
          <select className="small-input" value={requested} onChange={(e) => setRequested(e.target.value)}>
            {student.skillsOffered.map((s) => <option key={s}>{s}</option>)}
          </select>
          <textarea
            className="small-input"
            rows="2"
            maxLength="300"
            placeholder="Optional message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="btn btn-success btn-sm" disabled={sending}>
            {sending ? "Sending..." : "Confirm & send"}
          </button>
        </form>
      )}
    </div>
  );
}