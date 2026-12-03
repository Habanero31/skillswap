import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const [student, setStudent] = useState(null);
  const [reviewData, setReviewData] = useState({ averageRating: 0, totalReviews: 0, reviews: [] });
  const [error, setError] = useState("");

  const isMine = !id || id === me._id;

  useEffect(() => {
    const studentId = isMine ? me._id : id;
    setError("");
    Promise.all([
      isMine ? API.get("/users/profile") : API.get(`/users/${id}`),
      API.get(`/reviews/user/${studentId}`),
    ])
      .then(([s, r]) => {
        setStudent(s.data);
        setReviewData(r.data);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load profile"));
  }, [id, isMine, me._id]);

  if (error) return <div className="container"><div className="error-msg">{error}</div></div>;
  if (!student) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <div className="card">
        <h2>{student.name}</h2>
        <p style={{ color: "#6b7280", margin: "4px 0 12px" }}>
          {[student.department, student.academicYear, student.college].filter(Boolean).join(" · ")}
        </p>
        <p style={{ marginBottom: 14 }}>{student.bio || "No bio added yet."}</p>

        <h4>Skills offered</h4>
        <div style={{ marginBottom: 12 }}>
          {student.skillsOffered.length
            ? student.skillsOffered.map((s) => <span key={s} className="tag tag-green">{s}</span>)
            : <span style={{ color: "#6b7280" }}>None yet</span>}
        </div>

        <h4>Skills wanted</h4>
        <div style={{ marginBottom: 16 }}>
          {student.skillsWanted.length
            ? student.skillsWanted.map((s) => <span key={s} className="tag">{s}</span>)
            : <span style={{ color: "#6b7280" }}>None yet</span>}
        </div>

        {isMine ? (
          <>
            <Link to="/profile/edit" className="btn btn-primary">Edit Profile</Link>{" "}
            <Link to="/skills" className="btn btn-outline">Manage Skills</Link>
          </>
        ) : (
          <Link to="/explore" className="btn btn-outline">Back to Explore</Link>
        )}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>
          Reviews ({reviewData.totalReviews}) · ⭐ {reviewData.averageRating || "No ratings"}
        </h3>
        {reviewData.reviews.length === 0 && <p style={{ marginTop: 8 }}>No reviews yet.</p>}
        {reviewData.reviews.map((r) => (
          <div key={r._id} style={{ borderTop: "1px solid #e5e7eb", marginTop: 12, paddingTop: 12 }}>
            <strong>{r.reviewer?.name}</strong> · {"⭐".repeat(r.rating)}
            <p>{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}