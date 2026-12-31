
import { NavLink, useNavigate } from "react-router-dom";
import "./SuperAdminLayout.css";

const SuperAdminLayout = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="superadmin-layout">
      <aside className="superadmin-sidebar">
        <div className="superadmin-brand">
          <h2>SeniorConnect AI</h2>
          <span>SUPER ADMIN</span>
        </div>

        <nav>
          <NavLink to="/superadmin/dashboard">
            Dashboard
          </NavLink>

          <NavLink to="/superadmin/colleges">
            Manage Colleges
          </NavLink>

          <NavLink to="/superadmin/requests">
            College Requests
          </NavLink>
        </nav>

        <button
          className="superadmin-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main className="superadmin-main">
        {children}
      </main>
    </div>
  );
};

export default SuperAdminLayout;
