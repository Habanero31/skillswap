import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import StudentCard from "../components/StudentCard";

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/users/matches/suggestions")
      .then((res) => setMatches(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load matches"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container">
      <h2 style={{ marginBottom: 6 }}>Match suggestions</h2>
      <p style={{ color: "#6b7280", marginBottom: 18 }}>
        Students who can teach what you want to learn, and want to learn what you can teach.
      </p>
      {error && <div className="error-msg">{error}</div>}
      {loading ? (
        <p>Loading...</p>
      ) : matches.length === 0 ? (
        <div className="card">
          <p>No matches yet. Add skills you offer and skills you want, then check again.</p>
          <Link to="/skills" className="btn btn-primary" style={{ marginTop: 12 }}>Manage skills</Link>
        </div>
      ) : (
        <div className="grid">
          {matches.map((m) => <StudentCard key={m.student._id} student={m.student} match={m} />)}
        </div>
      )}
    </div>
  );
}