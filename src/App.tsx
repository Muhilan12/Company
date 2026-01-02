import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/components/widgets/admin";
import Organization from "./pages/components/org/organization";
import OrganizationUser from "./pages/components/org/OrganizationUserManagement";
import AcceptUserInvites from "./pages/components/org/AcceptInvite";
import Task from "./pages/components/org/task";
import ManagerDashboard from "./pages/components/widgets/managerdashboard";
import WorkerDashboard from "./pages/components/widgets/worker";
import AssignedTasks from "./pages/components/widgets/task/taskassigned";
import Layout from "./pages/Layout";

// Protected wrapper for pages that need Layout
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  return <Layout>{children}</Layout>;
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  React.useEffect(() => {
    const token = localStorage.getItem('access_token');
    setIsAuthenticated(!!token);
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public routes without Layout */}
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/acceptinvite" element={<AcceptUserInvites />} />

        {/* Protected routes with Layout */}
        {isAuthenticated ? (
          <>
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/organization" element={
              <ProtectedRoute>
                <Organization />
              </ProtectedRoute>
            } />
            <Route path="/orgusers" element={
              <ProtectedRoute>
                <OrganizationUser />
              </ProtectedRoute>
            } />
            <Route path="/task" element={
              <ProtectedRoute>
                <Task />
              </ProtectedRoute>
            } />
           
          </>
        ) : (
          <Route path="*" element={<Navigate to="/login" />} />
        )}
         <Route path="/managerDashboard" element={
              
                <ManagerDashboard />
             
            } />
            <Route path="/workerDashboard" element={
              
                <WorkerDashboard />
              
            } />
            <Route path="/assigntask" element={
              
                <AssignedTasks />
            
            } />
      </Routes>
    </Router>
  );
};

export default App;