import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { User, CheckCircle, Target, BookOpen, Settings, ArrowLeft } from 'lucide-react';

const roleLabels = {
    user:   { label: 'User',          Icon: User,        color: '#1A3263' },
    ap:     { label: 'AP (Validator)', Icon: CheckCircle, color: '#547792' },
    coach:  { label: 'Coach',          Icon: Target,      color: '#2e6b5e' },
    mentor: { label: 'Mentor',         Icon: BookOpen,    color: '#6b4a2e' },
    admin:  { label: 'Admin',          Icon: Settings,    color: '#3d2e6b' },
};

const Login = () => {
    const [email, setEmail]       = useState('');
    const [password, setPassword] = useState('');
    const [error, setError]       = useState('');
    const { login, logout }       = useAuth();
    const navigate                = useNavigate();
    const [searchParams]          = useSearchParams();
    const roleKey                 = searchParams.get('role') || 'user';
    const roleInfo                = roleLabels[roleKey] || roleLabels.user;
    const { Icon }                = roleInfo;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const userData = await login(email, password);
            // Enforce role-specific login
            if (userData.role !== roleKey) {
                logout();
                setError(`Access denied. This login is for ${roleInfo.label}s only.`);
                return;
            }
            navigate('/dashboard');
        } catch {
            setError('Invalid email or password');
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                {/* Back */}
                <Link to="/" className="login-back">
                    <ArrowLeft size={16} /> Back to Home
                </Link>

                {/* Role Badge */}
                <div className="login-role-badge">
                    <div
                        className="login-role-badge__icon"
                        style={{ background: roleInfo.color }}
                    >
                        <Icon size={32} />
                    </div>
                    <h2 style={{ color: roleInfo.color, fontSize: '24px', fontWeight: '800' }}>
                        {roleInfo.label} Login
                    </h2>
                    <p style={{ color: '#888', fontSize: '14px', marginTop: '4px' }}>
                        Sign in to your account
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <label style={{ fontWeight: '600', color: '#1A3263', fontSize: '14px' }}>
                        Email
                    </label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="Enter your email"
                        className="input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{ marginTop: '6px' }}
                    />

                    <label style={{ fontWeight: '600', color: '#1A3263', fontSize: '14px' }}>
                        Password
                    </label>
                    <input
                        id="login-password"
                        type="password"
                        placeholder="Enter your password"
                        className="input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ marginTop: '6px' }}
                    />

                    {error && <div className="login-error">{error}</div>}

                    <button
                        id="login-submit"
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '14px', fontSize: '16px', marginTop: '8px', background: roleInfo.color }}
                    >
                        Sign In
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
