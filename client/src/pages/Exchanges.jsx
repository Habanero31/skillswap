import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

function ReviewForm({ exchangeId, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await API.post("/reviews", { exchangeId, rating: Number(rating), comment });
      onDone("Review submitted. Thank you!");
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ marginTop: 10 }}>
      {error && <div className="error-msg">{error}</div>}
      <select className="small-input" value={rating} onChange={(e) => setRating(e.target.value)}>
        <option value="5">⭐⭐⭐⭐⭐ (5)</option>
        <option value="4">⭐⭐⭐⭐ (4)</option>
        <option value="3">⭐⭐⭐ (3)</option>
        <option value="2">⭐⭐ (2)</option>
        <option value="1">⭐ (1)</option>
      </select>
      <textarea className="small-input" rows="2" maxLength="500" placeholder="Write feedback..." value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn btn-primary btn-sm" disabled={saving}>{saving ? "Submitting..." : "Submit review"}</button>
    </form>
  );
}

export default function Exchanges() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reviewing, setReviewing] = useState(null);

  const load = async () => {
    try {
      const { data } = await API.get("/requests/exchanges");
      setList(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load exchanges");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const complete = async (id) => {
    setError("");
    setSuccess("");
    try {
      await API.put(`/requests/${id}/complete`);
      setSuccess("Exchange marked as completed. You can now leave a review.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not complete exchange");
    }
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: 16 }}>My exchanges</h2>
      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : list.length === 0 ? (
        <div className="card"><p>No accepted exchanges yet.</p></div>
      ) : (
        <div className="grid">
          {list.map((r) => {
            const iAmSender = r.sender._id === user._id;
            const partner = iAmSender ? r.receiver : r.sender;
            const iTeach = iAmSender ? r.offeredSkill : r.requestedSkill;
            const iLearn = iAmSender ? r.requestedSkill : r.offeredSkill;
            return (
              <div key={r._id} className="card">
                <div className="row">
                  <h3><Link to={`/profile/${partner._id}`}>{partner.name}</Link></h3>
                  <span className={`badge status-${r.status}`}>{r.status}</span>
                </div>
                <p style={{ margin: "10px 0" }}>
                  🎓 You teach: <strong>{iTeach}</strong><br />
                  📘 You learn: <strong>{iLearn}</strong>
                </p>
                <p style={{ color: "#6b7280", fontSize: 13 }}>Updated {new Date(r.updatedAt).toLocaleDateString()}</p>

                {r.status === "accepted" && (
                  <button className="btn btn-success btn-sm" style={{ marginTop: 10 }} onClick={() => complete(r._id)}>
                    Mark as completed
                  </button>
                )}
                {r.status === "completed" && (
                  <>
                    <button className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={() => setReviewing(reviewing === r._id ? null : r._id)}>
                      {reviewing === r._id ? "Close" : "Leave a review"}
                    </button>
                    {reviewing === r._id && (
                      <ReviewForm
                        exchangeId={r._id}
                        onDone={(msg) => {
                          setSuccess(msg);
                          setReviewing(null);
                        }}
                      />
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}