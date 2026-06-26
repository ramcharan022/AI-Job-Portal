import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Page imports
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import JobSearch from './pages/JobSearch';
import PostJob from './pages/PostJob';
import InterviewPrepPage from './pages/InterviewPrepPage';
import CareerAdvisorPage from './pages/CareerAdvisorPage';

// Dashboards
import CandidateDashboard from './pages/CandidateDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Dashboard switcher based on role
const DashboardSwitcher = () => {
  const { user } = useAuth();
  if (user?.role === 'admin') {
    return <AdminDashboard />;
  }
  if (user?.role === 'recruiter') {
    return <RecruiterDashboard />;
  }
  return <CandidateDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col justify-between selection:bg-indigo-500">
          
          {/* Main Layout Container */}
          <div className="flex-grow flex flex-col">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Role Unified Dashboard */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardSwitcher />
                    </ProtectedRoute>
                  }
                />

                {/* Candidate Specific Actions */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['candidate']}>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/jobs"
                  element={
                    <ProtectedRoute allowedRoles={['candidate']}>
                      <JobSearch />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/interview-prep"
                  element={
                    <ProtectedRoute allowedRoles={['candidate']}>
                      <InterviewPrepPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/career-advisor"
                  element={
                    <ProtectedRoute allowedRoles={['candidate']}>
                      <CareerAdvisorPage />
                    </ProtectedRoute>
                  }
                />

                {/* Recruiter / Admin Job Posting */}
                <Route
                  path="/post-job"
                  element={
                    <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                      <PostJob />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>

          {/* Footer banner */}
          <footer className="py-6 text-center border-t border-slate-900 bg-slate-950/20 text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
            &copy; {new Date().getFullYear()} Antigravity AI Recruitment Technologies. All rights reserved.
          </footer>

        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
