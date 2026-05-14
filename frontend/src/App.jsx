import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import APCoachDashboard from './pages/APCoachDashboard';
import MentorDashboard from './pages/MentorDashboard';
import AdminPanel from './pages/AdminPanel';
import './index.css';

// Redirect to correct dashboard based on role
const RoleRouter = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/" />;
    switch (user.role) {
        case 'user':    return <Navigate to="/dashboard/user" />;
        case 'ap':      return <Navigate to="/dashboard/ap" />;
        case 'coach':   return <Navigate to="/dashboard/coach" />;
        case 'mentor':  return <Navigate to="/dashboard/mentor" />;
        case 'admin':   return <Navigate to="/admin" />;
        default:        return <Navigate to="/" />;
    }
};

// Protect a route — redirect to home if not logged in or wrong role
const PrivateRoute = ({ children, roles }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/" />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
    return children;
};

const Footer = () => (
    <footer className="global-footer">
        Designed and Developed by{' '}
        <a 
            href="https://bsamportfolio.netlify.app" 
            target="_blank" 
            rel="noopener noreferrer"
        >
            B.Sam
        </a>
    </footer>
);

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Public */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />

                    {/* Role redirect hub */}
                    <Route path="/dashboard" element={<PrivateRoute><RoleRouter /></PrivateRoute>} />

                    {/* Role-specific dashboards */}
                    <Route path="/dashboard/user" element={
                        <PrivateRoute roles={['user']}>
                            <UserDashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/dashboard/ap" element={
                        <PrivateRoute roles={['ap']}>
                            <APCoachDashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/dashboard/coach" element={
                        <PrivateRoute roles={['coach']}>
                            <APCoachDashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/dashboard/mentor" element={
                        <PrivateRoute roles={['mentor']}>
                            <MentorDashboard />
                        </PrivateRoute>
                    } />

                    {/* Admin */}
                    <Route path="/admin" element={
                        <PrivateRoute roles={['admin']}>
                            <AdminPanel />
                        </PrivateRoute>
                    } />

                    {/* Catch-all */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
                <Footer />
            </Router>
        </AuthProvider>
    );
}

export default App;
