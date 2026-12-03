import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import AddSkills from "./pages/AddSkills";
import Explore from "./pages/Explore";
import Matches from "./pages/Matches";
import Requests from "./pages/Requests";
import Exchanges from "./pages/Exchanges";
import Reviews from "./pages/Reviews";

const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<P><Dashboard /></P>} />
          <Route path="/profile" element={<P><Profile /></P>} />
          <Route path="/profile/edit" element={<P><EditProfile /></P>} />
          <Route path="/profile/:id" element={<P><Profile /></P>} />
          <Route path="/skills" element={<P><AddSkills /></P>} />
          <Route path="/explore" element={<P><Explore /></P>} />
          <Route path="/matches" element={<P><Matches /></P>} />
          <Route path="/requests" element={<P><Requests /></P>} />
          <Route path="/exchanges" element={<P><Exchanges /></P>} />
          <Route path="/reviews" element={<P><Reviews /></P>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;