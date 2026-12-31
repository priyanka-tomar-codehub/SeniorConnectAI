
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./ManageCollegeRequests.css";

const ManageCollegeRequests = () => {
  const [requests, setRequests] = useState([]);
  const [passwords, setPasswords] = useState({});
  const [reasons, setReasons] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchRequests = async () => {
    try {
      const response = await api.get("/superadmin/requests");
      setRequests(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id) => {
    const adminPassword = passwords[id];

    if (!adminPassword || adminPassword.length < 8) {
      setError("Admin password must be at least 8 characters.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await api.patch(
        `/superadmin/requests/${id}/approve`,
        { adminPassword }
      );

      setMessage(response.data.message);
      setPasswords(prev => ({ ...prev, [id]: "" }));
      await fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Approval failed");
    }
  };

  const handleReject = async (id) => {
    try {
      setError("");
      setMessage("");

      const response = await api.patch(
        `/superadmin/requests/${id}/reject`,
        { rejectionReason: reasons[id] || "Request rejected by Super Admin" }
      );

      setMessage(response.data.message);
      await fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Rejection failed");
    }
  };

  return (
    <div className="manage-requests">
      <header>
        <h1>College Registration Requests</h1>
        <p>Review and manage requests from colleges.</p>
      </header>

      {message && <p className="request-success">{message}</p>}
      {error && <p className="request-error">{error}</p>}

      <section className="requests-container">
        <h2>All Requests ({requests.length})</h2>

        {loading ? (
          <p>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p>No college registration requests found.</p>
        ) : (
          requests.map(request => (
            <div className="request-card" key={request._id}>
              <div className="request-heading">
                <h3>{request.collegeName}</h3>
                <span className={`request-status ${request.status}`}>
                  {request.status}
                </span>
              </div>

              <p><strong>College Code:</strong> {request.collegeCode}</p>
              <p><strong>Contact:</strong> {request.contactName}</p>
              <p><strong>Email:</strong> {request.contactEmail}</p>
              <p><strong>Phone:</strong> {request.contactPhone}</p>
              <p>
                <strong>Email Domains:</strong>{" "}
                {request.emailDomains?.join(", ") || "Not provided"}
              </p>

              {request.status === "pending" && (
                <div className="request-actions">
                  <input
                    type="password"
                    placeholder="Set College Admin password (min 8 characters)"
                    value={passwords[request._id] || ""}
                    onChange={(e) =>
                      setPasswords(prev => ({
                        ...prev,
                        [request._id]: e.target.value
                      }))
                    }
                  />

                  <button
                    className="approve-request-btn"
                    onClick={() => handleApprove(request._id)}
                  >
                    Approve
                  </button>

                  <input
                    type="text"
                    placeholder="Rejection reason (optional)"
                    value={reasons[request._id] || ""}
                    onChange={(e) =>
                      setReasons(prev => ({
                        ...prev,
                        [request._id]: e.target.value
                      }))
                    }
                  />

                  <button
                    className="reject-request-btn"
                    onClick={() => handleReject(request._id)}
                  >
                    Reject
                  </button>
                </div>
              )}

              {request.status === "rejected" && request.rejectionReason && (
                <p><strong>Rejection Reason:</strong> {request.rejectionReason}</p>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default ManageCollegeRequests;
