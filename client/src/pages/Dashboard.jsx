import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      API.get("/users/matches/suggestions"),
      API.get("/requests/incoming"),
      API.get("/requests/sent"),
      API.get("/requests/exchanges"),
    ])
      .then(([m, i, s, e]) => {
        setMatches(m.data);
        setIncoming(i.data);
        setSent(s.data);
        setExchanges(e.data);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load dashboard"));
  }, []);

  const pending = incoming.filter((r) => r.status === "pending");
  const accepted = exchanges.filter((r) => r.status === "accepted");

  const activity = [
    ...incoming.map((r) => ({ id: r._id, time: r.updatedAt, text: `${r.sender.name} → you: ${r.status} (${r.offeredSkill} ↔ ${r.requestedSkill})` })),
    ...sent.map((r) => ({ id: r._id + "s", time: r.updatedAt, text: `You → ${r.receiver.name}: ${r.status} (${r.offeredSkill} ↔ ${r.requestedSkill})` })),
  ]
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 5);

  return (
    <div className="container">
      <h2 style={{ marginBottom: 16 }}>Welcome back, {user.name}! 👋</h2>
      {error && <div className="error-msg">{error}</div>}

      <div className="grid">
        <div className="card">
          <h3>My profile</h3>
          <p style={{ color: "#6b7280", margin: "6px 0" }}>
            {[user.department, user.academicYear, user.college].filter(Boolean).join(" · ") || "Complete your profile"}
          </p>
          <p style={{ marginBottom: 12 }}>{user.bio || "No bio yet."}</p>
          <Link to="/profile" className="btn btn-outline btn-sm">View</Link>{" "}
          <Link to="/profile/edit" className="btn btn-primary btn-sm">Edit</Link>
        </div>
        <div className="card stat">
          <h1>{user.skillsOffered.length}</h1>
          <p>Skills I offer</p>
        </div>
        <div className="card stat">
          <h1>{user.skillsWanted.length}</h1>
          <p>Skills I want</p>
        </div>
      </div>

      <div className="grid mt">
        <div className="card">
          <div className="row"><h3>Suggested matches</h3><Link to="/matches">See all</Link></div>
          {matches.length === 0 && <p style={{ marginTop: 8 }}>No matches yet. Add more skills.</p>}
          {matches.slice(0, 3).map((m) => (
            <div key={m.student._id} className="row" style={{ borderTop: "1px solid #e5e7eb", marginTop: 10, paddingTop: 10 }}>
              <Link to={`/profile/${m.student._id}`}>{m.student.name}</Link>
              <span className="badge status-accepted">{m.score}%</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="row"><h3>Pending requests ({pending.length})</h3><Link to="/requests">Manage</Link></div>
          {pending.length === 0 && <p style={{ marginTop: 8 }}>No pending requests.</p>}
          {pending.slice(0, 3).map((r) => (
            <div key={r._id} style={{ borderTop: "1px solid #e5e7eb", marginTop: 10, paddingTop: 10 }}>
              <strong>{r.sender.name}</strong>: teaches {r.offeredSkill}, wants {r.requestedSkill}
            </div>
          ))}
        </div>

        <div className="card">
          <div className="row"><h3>Accepted exchanges ({accepted.length})</h3><Link to="/exchanges">View</Link></div>
          {accepted.length === 0 && <p style={{ marginTop: 8 }}>No ongoing exchanges.</p>}
          {accepted.slice(0, 3).map((r) => (
            <div key={r._id} style={{ borderTop: "1px solid #e5e7eb", marginTop: 10, paddingTop: 10 }}>
              {r.sender._id === user._id ? r.receiver.name : r.sender.name}: {r.offeredSkill} ↔ {r.requestedSkill}
            </div>
          ))}
        </div>
      </div>

      <div className="card mt">
        <h3>Recent activity</h3>
        {activity.length === 0 && <p style={{ marginTop: 8 }}>Nothing yet.</p>}
        {activity.map((a) => (
          <div key={a.id} style={{ borderTop: "1px solid #e5e7eb", marginTop: 10, paddingTop: 10 }}>
            {a.text} <span style={{ color: "#6b7280", fontSize: 13 }}>· {new Date(a.time).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}