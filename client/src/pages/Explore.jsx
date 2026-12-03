import { useEffect, useState } from "react";
import API from "../api/axios";
import StudentCard from "../components/StudentCard";

export default function Explore() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // wait 400ms after typing stops before calling the API
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await API.get("/users", { params: { search, department, year } });
        setStudents(data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load students");
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search, department, year]);

  return (
    <div className="container">
      <h2 style={{ marginBottom: 16 }}>Explore students</h2>
      <div className="filters">
        <input placeholder="Search by name or skill..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <input placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} style={{ flex: "0 0 180px", minWidth: 150 }} />
        <select value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">All years</option>
          <option>1st Year</option>
          <option>2nd Year</option>
          <option>3rd Year</option>
          <option>4th Year</option>
        </select>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {loading ? (
        <p>Loading...</p>
      ) : students.length === 0 ? (
        <p>No students found.</p>
      ) : (
        <div className="grid">
          {students.map((s) => <StudentCard key={s._id} student={s} />)}
        </div>
      )}
    </div>
  );
}