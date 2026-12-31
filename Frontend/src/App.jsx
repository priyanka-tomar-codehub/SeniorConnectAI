import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import MentorDashboard from "./pages/MentorDashboard";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./components/ProtectedRoute";
import MentorProfile from "./pages/MentorProfile";
import MockInterview from "./pages/MockInterview";
import ChatPage from "./pages/ChatPage";
import ManageStudents from "./pages/admin/ManageStudents";
import ManageAlumni from "./pages/admin/ManageAlumni";
import VerifyAlumni from "./pages/admin/VerifyAlumni";
import ManageBookings from "./pages/admin/ManageBookings";
import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";
import ManageColleges from "./pages/superadmin/ManageColleges";
import ManageCollegeRequests from "./pages/superadmin/ManageCollegeRequests";
import CollegeRegistration from "./pages/CollegeRegistration";
import SuperAdminLayout from "./components/superadmin/SuperAdminLayout";

function App() {
  return (
    <BrowserRouter>
      
     
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
  path="/superadmin/dashboard"
  element={
    <ProtectedRoute allowedRole="superadmin">
      <SuperAdminLayout>
        <SuperAdminDashboard />
      </SuperAdminLayout>
    </ProtectedRoute>
  }
/>

<Route
  path="/superadmin/colleges"
  element={
    <ProtectedRoute allowedRole="superadmin">
      <SuperAdminLayout>
        <ManageColleges />
      </SuperAdminLayout>
    </ProtectedRoute>
  }
/>

<Route
  path="/superadmin/requests"
  element={
    <ProtectedRoute allowedRole="superadmin">
      <SuperAdminLayout>
        <ManageCollegeRequests />
      </SuperAdminLayout>
    </ProtectedRoute>
  }
/>
        <Route
          path="/student-dashboard"
          element={<ProtectedRoute allowedRole = "student">
      <StudentDashboard />
    </ProtectedRoute>}
        />

        <Route
          path="/mentor-dashboard"
          element={<ProtectedRoute allowedRole = "alumni">
      <MentorDashboard />
    </ProtectedRoute>}
        />
          
      <Route
        path="/mentor/:id"
        element={
          <ProtectedRoute allowedRole="student">
            <MentorProfile />
          </ProtectedRoute>
        }
      />    

      <Route
        path="/mock-interview"
        element={
          <ProtectedRoute allowedRole="student">
            <MockInterview />
          </ProtectedRoute>
        }
      />
 
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="collegeAdmin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/students"
          element={
            <ProtectedRoute allowedRole="collegeAdmin">
              <ManageStudents />
            </ProtectedRoute>
          }
        />
       <Route
          path="/chat/:chatId"
          element={
        <ProtectedRoute allowedRole={["student", "alumni"]}>
            <ChatPage />
        </ProtectedRoute>
    }
/>

    <Route
        path="/admin/alumni"
        element={
            <ProtectedRoute allowedRole="collegeAdmin">
                <ManageAlumni />
            </ProtectedRoute>
        }
    />

    <Route
    path="/admin/verify-alumni"
    element={
        <ProtectedRoute allowedRole="collegeAdmin">
            <VerifyAlumni />
        </ProtectedRoute>
    }
    />

    <Route
    path="/admin/bookings"
    element={
        <ProtectedRoute allowedRole="collegeAdmin">
            <ManageBookings />
        </ProtectedRoute>
    }
    />

    <Route
  path="/register-college"
  element={<CollegeRegistration />}
/>
                  
      </Routes>
    </BrowserRouter>
  );
}

export default App;

