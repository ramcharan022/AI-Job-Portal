import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, User, LogOut, Briefcase, BrainCircuit, LineChart, ShieldAlert } from 'lucide-react';

const Navbar = () => {
  const { user, logout, notifications, unreadCount, markNotificationRead } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 border-b border-slate-800 px-6 py-4 shadow-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          <BrainCircuit className="h-8 w-8 text-indigo-400 animate-pulse-slow" />
          <span>Antigravity AI</span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          {user?.role === 'candidate' && (
            <>
              <Link to="/jobs" className="hover:text-indigo-400 transition">Search Jobs</Link>
              <Link to="/dashboard" className="hover:text-indigo-400 transition">My Dashboard</Link>
              <Link to="/interview-prep" className="hover:text-indigo-400 transition">AI Mock Interview</Link>
              <Link to="/career-advisor" className="hover:text-indigo-400 transition">AI Career Advisor</Link>
              <Link to="/profile" className="hover:text-indigo-400 transition">Profile Setup</Link>
            </>
          )}

          {user?.role === 'recruiter' && (
            <>
              <Link to="/dashboard" className="hover:text-indigo-400 transition">Recruiter Dashboard</Link>
              <Link to="/post-job" className="hover:text-indigo-400 transition">Post a Job</Link>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <Link to="/dashboard" className="hover:text-indigo-400 transition">Admin Analytics</Link>
            </>
          )}
        </div>

        {/* User / Actions */}
        <div className="flex items-center gap-4">
          {user ? (
            <>
              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-slate-400 hover:text-slate-200 transition bg-slate-900/60 rounded-full border border-slate-800 hover:border-slate-700"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-3 w-3 bg-indigo-500 rounded-full ring-2 ring-slate-950 animate-bounce"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 glass-card rounded-xl p-4 shadow-2xl z-50">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                      <h4 className="font-semibold text-slate-200 text-sm">Notifications</h4>
                      <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-indigo-400 font-medium">
                        {unreadCount} unread
                      </span>
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-2 text-xs pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-slate-400 text-center py-4">No notifications yet.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            onClick={() => {
                              if (notif.status === 'unread') {
                                markNotificationRead(notif._id);
                              }
                            }}
                            className={`p-2.5 rounded-lg border cursor-pointer transition ${
                              notif.status === 'unread'
                                ? 'bg-indigo-950/20 border-indigo-900/40 hover:bg-indigo-950/30'
                                : 'bg-slate-900/30 border-slate-800/40 hover:bg-slate-900/40'
                            }`}
                          >
                            <p className="text-slate-300 font-light leading-relaxed">{notif.message}</p>
                            <span className="text-[10px] text-slate-500 block mt-1">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Details Button */}
              <div className="flex items-center gap-3">
                <div className="hidden lg:block text-right">
                  <p className="text-xs font-semibold text-slate-200">{user.name}</p>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-slate-900 hover:bg-red-950/20 text-slate-300 hover:text-red-400 border border-slate-800 hover:border-red-900/30 rounded-lg transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-300 hover:text-white px-3 py-1.5 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="text-sm font-bold bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg text-white shadow-lg shadow-indigo-600/20 transition"
              >
                Join Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
