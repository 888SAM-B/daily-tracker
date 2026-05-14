import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, CheckCircle, Target, BookOpen, Settings } from 'lucide-react';

const roles = [
    { label: 'User',   Icon: User,        color: '#1A3263', desc: 'Track your daily habits' },
    { label: 'AP',     Icon: CheckCircle, color: '#547792', desc: 'Validate & score entries' },
    { label: 'Coach',  Icon: Target,      color: '#2e6b5e', desc: 'Monitor & guide users' },
    { label: 'Mentor', Icon: BookOpen,    color: '#6b4a2e', desc: 'Analyse overall performance' },
    { label: 'Admin',  Icon: Settings,    color: '#3d2e6b', desc: 'Manage the entire system' },
];

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="landing">
            {/* Hero */}
            <div className="landing__hero">
                <h1 className="landing__title">28 Days Challenge</h1>
                <p className="landing__subtitle">
                    Role-Based Habit Tracking &amp; Coaching Platform
                </p>
            </div>

            {/* Role Cards */}
            <div className="roles-grid">
                {roles.map(({ label, Icon, color, desc }) => (
                    <button
                        key={label}
                        className="role-card"
                        onClick={() => navigate(`/login?role=${label.toLowerCase()}`)}
                        id={`role-${label.toLowerCase()}`}
                    >
                        <div className="role-card__icon" style={{ background: color }}>
                            <Icon size={26} />
                        </div>
                        <span className="role-card__name">{label}</span>
                        <span className="role-card__desc">{desc}</span>
                        <span className="role-card__btn">Login &rarr;</span>
                    </button>
                ))}
            </div>

            <p className="landing__footer">
                28 Days Challenge Management System &bull; v1.0
            </p>
        </div>
    );
};

export default LandingPage;
