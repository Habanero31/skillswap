import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="container" style={{ textAlign: "center", paddingTop: 80 }}>
      <h1 style={{ fontSize: 44, marginBottom: 14 }}>Swap skills, not money</h1>
      <p style={{ fontSize: 18, color: "#4b5563", maxWidth: 560, margin: "0 auto 28px" }}>
        SkillSwap connects college students who can teach what you want to learn,
        and want to learn what you can teach.
      </p>
      {user ? (
        <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
      ) : (
        <>
          <Link to="/register" className="btn btn-primary">Get Started</Link>{" "}
          <Link to="/login" className="btn btn-outline">Login</Link>
        </>
      )}
    </div>
  );
}