import React from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/dashboard" className="text-xl font-bold">
                ITSM System
              </Link>
              <nav className="flex space-x-2">
                <Link
                  to="/dashboard"
                  className={`px-3 py-2 rounded ${isActive('/dashboard') ? 'bg-blue-800' : 'hover:bg-blue-800'}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/incidents"
                  className={`px-3 py-2 rounded ${isActive('/incidents') ? 'bg-blue-800' : 'hover:bg-blue-800'}`}
                >
                  Incidents
                </Link>
                <Link
                  to="/problems"
                  className={`px-3 py-2 rounded ${isActive('/problems') ? 'bg-blue-800' : 'hover:bg-blue-800'}`}
                >
                  Problems
                </Link>
                <Link
                  to="/changes"
                  className={`px-3 py-2 rounded ${isActive('/changes') ? 'bg-blue-800' : 'hover:bg-blue-800'}`}
                >
                  Changes
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/users"
                    className={`px-3 py-2 rounded ${isActive('/users') ? 'bg-blue-800' : 'hover:bg-blue-800'}`}
                  >
                    Users
                  </Link>
                )}
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">
                {user?.username} <span className="text-blue-300">({user?.role})</span>
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
