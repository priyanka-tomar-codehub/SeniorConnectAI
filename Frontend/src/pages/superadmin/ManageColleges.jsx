
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./ManageColleges.css";

const ManageColleges = () => {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    code: "",
    emailDomains: ""
  });

  const fetchColleges = async () => {
    try {
      const response = await api.get("/superadmin/colleges");
      setColleges(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load colleges");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        emailDomains: form.emailDomains
          .split(",")
          .map(domain => domain.trim().toLowerCase())
          .filter(Boolean)
      };

      const response = await api.post("/superadmin/colleges", payload);

      setMessage(response.data.message);
      setForm({ name: "", code: "", emailDomains: "" });
      await fetchColleges();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create college");
    }
  };

  const handleToggleStatus = async (id) => {
    setError("");
    setMessage("");

    try {
      const response = await api.patch(`/superadmin/colleges/${id}/status`);
      setMessage(response.data.message);
      await fetchColleges();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div className="manage-colleges">
      <header>
        <h1>Manage Colleges</h1>
        <p>Create and manage colleges registered on SeniorConnect AI.</p>
      </header>

      <section className="college-form-card">
        <h2>Add New College</h2>

        <form onSubmit={handleCreate}>
          <input
            name="name"
            placeholder="College Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="code"
            placeholder="College Code (e.g. ABC-001)"
            value={form.code}
            onChange={handleChange}
            required
          />

          <input
            name="emailDomains"
            placeholder="Email domains (comma separated, optional)"
            value={form.emailDomains}
            onChange={handleChange}
          />

          <button type="submit">Create College</button>
        </form>
      </section>

      {message && <p className="college-success">{message}</p>}
      {error && <p className="college-error">{error}</p>}

      <section className="college-list-section">
        <h2>All Colleges ({colleges.length})</h2>

        {loading ? (
          <p>Loading colleges...</p>
        ) : colleges.length === 0 ? (
          <p>No colleges found.</p>
        ) : (
          <div className="college-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>College Name</th>
                  <th>Code</th>
                  <th>Email Domains</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {colleges.map((college) => (
                  <tr key={college._id}>
                    <td>{college.name}</td>
                    <td>{college.code}</td>
                    <td>{college.emailDomains?.join(", ") || "Not added"}</td>
                    <td>
                      <span className={college.isActive ? "status-active" : "status-inactive"}>
                        {college.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        className={college.isActive ? "deactivate-btn" : "activate-btn"}
                        onClick={() => handleToggleStatus(college._id)}
                      >
                        {college.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default ManageColleges;
