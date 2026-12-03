import { useEffect, useState } from "react";
import API from "../api/axios";

export default function Reviews() {
  const [data, setData] = useState({ averageRating: 0, received: [], given: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/reviews/mine")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load reviews"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h2 style={{ marginBottom: 16 }}>Reviews</h2>
      {error && <div className="error-msg">{error}</div>}

      <div className="card stat" style={{ maxWidth: 260, marginBottom: 20 }}>
        <h1>⭐ {data.averageRating || "–"}</h1>
        <p>Average rating ({data.received.length} reviews)</p>
      </div>

      <div className="grid">
        <div className="card">
          <h3>Reviews I received</h3>
          {data.received.length === 0 && <p style={{ marginTop: 8 }}>None yet.</p>}
          {data.received.map((r) => (
            <div key={r._id} style={{ borderTop: "1px solid #e5e7eb", marginTop: 12, paddingTop: 12 }}>
              <strong>{r.reviewer?.name}</strong> · {"⭐".repeat(r.rating)}
              <p>{r.comment || "No comment"}</p>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Reviews I gave</h3>
          {data.given.length === 0 && <p style={{ marginTop: 8 }}>None yet.</p>}
          {data.given.map((r) => (
            <div key={r._id} style={{ borderTop: "1px solid #e5e7eb", marginTop: 12, paddingTop: 12 }}>
              To <strong>{r.reviewee?.name}</strong> · {"⭐".repeat(r.rating)}
              <p>{r.comment || "No comment"}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}