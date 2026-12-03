import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";

export default function Requests() {
  const [tab, setTab] = useState("incoming");
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    try {
      const [i, s] = await Promise.all([API.get("/requests/incoming"), API.get("/requests/sent")]);
      setIncoming(i.data);
      setSent(s.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    setError("");
    setSuccess("");
    try {
      await API.put(`/requests/${id}/${action}`);
      setSuccess(`Request ${action}ed`.replace("rejected", "rejected").replace("cancelled", "cancelled"));
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const list = tab === "incoming" ? incoming : sent;

  return (
    <div className="container">
      <h2 style={{ marginBottom: 16 }}>Exchange requests</h2>
      <div className="tabs">
        <button className={`tab ${tab === "incoming" ? "active" : ""}`} onClick={() => setTab("incoming")}>
          Incoming ({incoming.length})
        </button>
        <button className={`tab ${tab === "sent" ? "active" : ""}`} onClick={() => setTab("sent")}>
          Sent ({sent.length})
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : list.length === 0 ? (
        <div className="card">
          <p>No {tab} requests.</p>
          {tab === "sent" && <Link to="/matches" className="btn btn-primary" style={{ marginTop: 12 }}>Find matches</Link>}
        </div>
      ) : (
        <div className="grid">
          {list.map((r) => {
            const other = tab === "incoming" ? r.sender : r.receiver;
            return (
              <div key={r._id} className="card">
                <div className="row">
                  <h3><Link to={`/profile/${other._id}`}>{other.name}</Link></h3>
                  <span className={`badge status-${r.status}`}>{r.status}</span>
                </div>
                <p style={{ margin: "10px 0" }}>
                  {tab === "incoming"
                    ? <>They will teach you <strong>{r.offeredSkill}</strong> and want to learn <strong>{r.requestedSkill}</strong> from you.</>
                    : <>You will teach <strong>{r.offeredSkill}</strong> and want to learn <strong>{r.requestedSkill}</strong>.</>}
                </p>
                {r.message && <p style={{ fontStyle: "italic", color: "#4b5563" }}>"{r.message}"</p>}
                <p style={{ color: "#6b7280", fontSize: 13, margin: "8px 0" }}>
                  Sent {new Date(r.createdAt).toLocaleDateString()}
                </p>
                {r.status === "pending" && tab === "incoming" && (
                  <>
                    <button className="btn btn-success btn-sm" onClick={() => act(r._id, "accept")}>Accept</button>{" "}
                    <button className="btn btn-danger btn-sm" onClick={() => act(r._id, "reject")}>Reject</button>
                  </>
                )}
                {r.status === "pending" && tab === "sent" && (
                  <button className="btn btn-danger btn-sm" onClick={() => act(r._id, "cancel")}>Cancel request</button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}