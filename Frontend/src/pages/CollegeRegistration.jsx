
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./CollegeRegistration.css";

const CollegeRegistration = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    collegeName: "",
    collegeCode: "",
    emailDomains: "",
    contactName: "",
    contactEmail: "",
    contactPhone: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const payload = {
        ...form,
        collegeCode: form.collegeCode.trim().toUpperCase(),
        emailDomains: form.emailDomains
          .split(",")
          .map(domain => domain.trim().toLowerCase())
          .filter(Boolean)
      };

      const response = await api.post(
        "/college-requests/submit",
        payload
      );

      setSuccess(response.data.message);
      setForm({
        collegeName: "",
        collegeCode: "",
        emailDomains: "",
        contactName: "",
        contactEmail: "",
        contactPhone: ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit college registration request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="college-registration">
      <div className="registration-card">
        <h1>Register Your College</h1>
        <p>
          Join SeniorConnect AI and connect your students
          with alumni mentors.
        </p>

        {success && (
          <div className="registration-success">{success}</div>
        )}

        {error && (
          <div className="registration-error">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <h3>College Information</h3>

          <input
            name="collegeName"
            placeholder="College Name"
            value={form.collegeName}
            onChange={handleChange}
            required
          />

          <input
            name="collegeCode"
            placeholder="Unique College Code"
            value={form.collegeCode}
            onChange={handleChange}
            required
          />

          <input
            name="emailDomains"
            placeholder="Email domains (optional, comma separated)"
            value={form.emailDomains}
            onChange={handleChange}
          />

          <h3>College Representative Details</h3>

          <input
            name="contactName"
            placeholder="Representative Name"
            value={form.contactName}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="contactEmail"
            placeholder="Official Contact Email"
            value={form.contactEmail}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="contactPhone"
            placeholder="Contact Phone"
            value={form.contactPhone}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Registration Request"}
          </button>
        </form>

        <button
          type="button"
          className="back-login-btn"
          onClick={() => navigate("/login")}
        >
          Back to Login
        </button>
      </div>
    </div>
  );
};

export default CollegeRegistration;
