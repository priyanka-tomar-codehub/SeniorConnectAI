
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./SuperAdminDashboard.css";

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState({
    totalColleges: 0,
    activeColleges: 0,
    inactiveColleges: 0,
    totalStudents: 0,
    totalAlumni: 0,
    totalCollegeAdmins: 0,
    pendingRequests: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/superadmin/dashboard");
        setStats(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load Super Admin dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    ["Total Colleges", stats.totalColleges, "🏛️"],
    ["Active Colleges", stats.activeColleges, "✅"],
    ["Inactive Colleges", stats.inactiveColleges, "⏸️"],
    ["Total Students", stats.totalStudents, "🎓"],
    ["Total Alumni", stats.totalAlumni, "👨‍💼"],
    ["College Admins", stats.totalCollegeAdmins, "👤"],
    ["Pending Requests", stats.pendingRequests, "⏳"],
  ];

  return (
    <div className="superadmin-dashboard">
      <header className="superadmin-welcome">
        <span>SUPER ADMIN PANEL</span>
        <h1>Welcome Back, Super Admin!</h1>
        <p>Manage colleges and monitor the SeniorConnect AI platform.</p>
      </header>

      <section className="superadmin-section">
        <h2>Platform Overview</h2>
        <p>Overview of colleges and platform users.</p>

        {loading ? (
          <p>Loading dashboard...</p>
        ) : error ? (
          <p className="superadmin-error">{error}</p>
        ) : (
          <div className="superadmin-stats-grid">
            {cards.map(([title, value, icon]) => (
              <div className="superadmin-stat-card" key={title}>
                <span>{icon}</span>
                <p>{title}</p>
                <h2>{value ?? 0}</h2>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SuperAdminDashboard;
