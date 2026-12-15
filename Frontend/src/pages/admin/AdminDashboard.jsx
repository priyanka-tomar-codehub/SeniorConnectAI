import { useEffect, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";
import "./AdminDashboard.css";

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalAlumni: 0,
        totalBookings: 0,
        pendingVerifications: 0,
        verifiedAlumni: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await api.get("/admin/dashboard");
                setStats(response.data.data);
            } catch (error) {
                console.error("Dashboard Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Failed to load dashboard data"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const dashboardCards = [
        {
            title: "Total Students",
            value: stats.totalStudents,
            icon: "🎓",
            description: "Registered students",
            theme: "green"
        },
        {
            title: "Total Alumni",
            value: stats.totalAlumni,
            icon: "👨‍💼",
            description: "Alumni community",
            theme: "orange"
        },
        {
            title: "Total Bookings",
            value: stats.totalBookings,
            icon: "📅",
            description: "Mentorship sessions",
            theme: "gold"
        },
        {
            title: "Pending Verifications",
            value: stats.pendingVerifications,
            icon: "⏳",
            description: "Awaiting approval",
            theme: "purple"
        },
        {
            title: "Verified Alumni",
            value: stats.verifiedAlumni,
            icon: "✓",
            description: "Approved mentors",
            theme: "sage"
        }
    ];

    return (
        <AdminLayout>
            <div className="admin-dashboard">

                {/* Welcome Section */}
                <div className="dashboard-welcome">
                    <div>
                        <span className="dashboard-label">
                            OVERVIEW
                        </span>

                        <h1>Welcome Back, Admin!</h1>

                        <p>
                            Here's what's happening in your
                            SeniorConnect AI community.
                        </p>
                    </div>

                    <div className="welcome-decoration">
                        <span>✦</span>
                        <div>SC</div>
                    </div>
                </div>

                {/* Statistics Section */}
                <div className="dashboard-section-heading">
                    <div>
                        <h2>Platform Overview</h2>
                        <p>Monitor your platform's activity and growth.</p>
                    </div>
                </div>

                {loading ? (
                    <div className="dashboard-message">
                        Loading dashboard statistics...
                    </div>
                ) : error ? (
                    <div className="dashboard-error">
                        {error}
                    </div>
                ) : (
                    <div className="dashboard-stats-grid">
                        {dashboardCards.map((card) => (
                            <div
                                className={`dashboard-stat-card ${card.theme}`}
                                key={card.title}
                            >
                                <div className="stat-card-top">
                                    <div className="stat-icon">
                                        {card.icon}
                                    </div>

                                    <span className="stat-indicator">
                                        ●
                                    </span>
                                </div>

                                <p className="stat-title">
                                    {card.title}
                                </p>

                                <h2 className="stat-value">
                                    {card.value ?? 0}
                                </h2>

                                <p className="stat-description">
                                    {card.description}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Bottom Section */}
                {!loading && !error && (
                    <div className="dashboard-bottom-card">
                        <div className="bottom-card-icon">
                            ✨
                        </div>

                        <div>
                            <h3>Building Better Connections</h3>
                            <p>
                                SeniorConnect AI brings students and alumni
                                together through mentorship, career guidance
                                and meaningful conversations.
                            </p>
                        </div>
                    </div>
                )}

            </div>
        </AdminLayout>
    );
};

export default AdminDashboard;