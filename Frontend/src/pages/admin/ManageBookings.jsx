import { useEffect, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";
import "./ManageBookings.css";

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await api.get("/admin/bookings");
                setBookings(response.data.data || []);
            } catch (error) {
                console.error("Bookings Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Failed to load bookings"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    const filteredBookings = bookings.filter((booking) => {
        const studentName = booking.student?.name || "";
        const mentorName = booking.mentor?.name || "";

        const matchesSearch =
            studentName.toLowerCase().includes(search.toLowerCase()) ||
            mentorName.toLowerCase().includes(search.toLowerCase()) ||
            booking.student?.email?.toLowerCase().includes(search.toLowerCase()) ||
            booking.mentor?.email?.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "all" || booking.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN");
    };

    return (
        <AdminLayout>
            <div className="manage-bookings-page">

                <div className="bookings-header">
                    <div>
                        <h2>Manage Bookings</h2>
                        <p>View and monitor all mentorship bookings.</p>
                    </div>

                    <div className="booking-count">
                        Total Bookings: {bookings.length}
                    </div>
                </div>

                <div className="booking-filters">
                    <input
                        type="text"
                        placeholder="Search student or mentor..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                {loading ? (
                    <p>Loading bookings...</p>
                ) : error ? (
                    <p className="booking-error">{error}</p>
                ) : filteredBookings.length === 0 ? (
                    <div className="no-bookings">
                        <h3>No bookings found</h3>
                        <p>There are no bookings matching your search.</p>
                    </div>
                ) : (
                    <div className="booking-table-wrapper">
                        <table className="booking-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Student</th>
                                    <th>Mentor</th>
                                    <th>Booking Date</th>
                                    <th>Slot Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBookings.map((booking, index) => (
                                    <tr key={booking._id}>
                                        <td>{index + 1}</td>

                                        <td>
                                            <strong>
                                                {booking.student?.name || "N/A"}
                                            </strong>
                                            <small>
                                                {booking.student?.email || ""}
                                            </small>
                                        </td>

                                        <td>
                                            <strong>
                                                {booking.mentor?.name || "N/A"}
                                            </strong>
                                            <small>
                                                {booking.mentor?.email || ""}
                                            </small>
                                        </td>

                                        <td>
                                            {formatDate(booking.createdAt)}
                                        </td>

                                        <td>
                                            {booking.slot
                                                ? `${booking.slot.startTime || "N/A"} - ${booking.slot.endTime || "N/A"}`
                                                : "N/A"}
                                        </td>

                                        <td>
                                            <span className={`booking-status ${booking.status}`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>
        </AdminLayout>
    );
};

export default ManageBookings;