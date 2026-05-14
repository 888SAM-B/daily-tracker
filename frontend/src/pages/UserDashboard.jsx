import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { LogOut, ClipboardList, LayoutDashboard, Menu, X, ClipboardCheck, Clock, Award } from 'lucide-react';
import DailyHabitForm from '../components/DailyHabitForm';

const navItems = [
    { key: 'summary', icon: LayoutDashboard, label: 'My Dashboard' },
    { key: 'form',    icon: ClipboardList,   label: 'Daily Entry'  },
];

const statusBadge = {
    pending:  { bg: '#fff3cd', color: '#856404', label: 'Pending Review' },
    approved: { bg: '#d1e7dd', color: '#0f5132', label: 'Approved'       },
    rejected: { bg: '#f8d7da', color: '#842029', label: 'Rejected'       },
    reviewed: { bg: '#cff4fc', color: '#055160', label: 'Reviewed'       },
};

const statConfigs = (entries) => [
    { label: 'Total Entries', value: entries.length,                                              Icon: ClipboardCheck, bg: '#e8f4fd' },
    { label: 'Approved',      value: entries.filter(e => e.status === 'approved').length,         Icon: ClipboardCheck, bg: '#d1e7dd' },
    { label: 'Pending',       value: entries.filter(e => e.status === 'pending').length,          Icon: Clock,          bg: '#fff3cd' },
    { label: 'Best Score',    value: entries.length ? Math.max(...entries.map(e => e.score?.total || 0)) : 0, Icon: Award, bg: '#fce4d6' },
];

const UserDashboard = () => {
    const { user, logout } = useAuth();
    const [entries, setEntries]   = useState([]);
    const [view, setView]         = useState('summary');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const fetchEntries = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/entries/history`);
            setEntries(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { fetchEntries(); }, []);

    const totalScore  = entries.reduce((acc, e) => acc + (e.score?.total || 0), 0);
    const weeklyTarget = 700;

    const switchView = (key) => { setView(key); setSidebarOpen(false); };

    return (
        <div className="layout">
            {/* Mobile header */}
            <div className="mobile-header">
                <button className="hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
                    {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
                <span className="mobile-header__brand">28 Days Challenge</span>
                <button className="hamburger" onClick={logout} aria-label="Logout">
                    <LogOut size={20} color="#ff6b6b" />
                </button>
            </div>

            {/* Overlay */}
            <div className={`sidebar-overlay${sidebarOpen ? ' sidebar-overlay--open' : ''}`} onClick={() => setSidebarOpen(false)} />

            {/* Sidebar */}
            <aside className={`sidebar${sidebarOpen ? ' sidebar--open' : ''}`}>
                <div className="sidebar__brand">
                    <h3>28 Days Challenge</h3>
                    <p>Habit Tracking</p>
                </div>

                <nav className="sidebar__nav">
                    {navItems.map(({ key, icon: Icon, label }) => (
                        <button
                            key={key}
                            className={`sidebar__nav-btn ${view === key ? 'sidebar__nav-btn--active' : 'sidebar__nav-btn--inactive'}`}
                            onClick={() => switchView(key)}
                        >
                            <Icon size={18} /> {label}
                        </button>
                    ))}
                </nav>

                <button className="sidebar__logout" onClick={logout}>
                    <LogOut size={18} /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                {/* Page header */}
                <div className="page-header">
                    <div>
                        <h1>Hello, {user?.name}</h1>
                        <p style={{ color: '#888', marginTop: '4px' }}>Track your daily habits and performance</p>
                    </div>

                    {/* Weekly Score */}
                    <div className="weekly-score">
                        <p className="weekly-score__label">WEEKLY SCORE</p>
                        <p className="weekly-score__value">{totalScore}</p>
                        <p className="weekly-score__sub">out of {weeklyTarget}</p>
                        <div className="progress-bar-wrap">
                            <div
                                className="progress-bar-fill"
                                style={{ width: `${Math.min((totalScore / weeklyTarget) * 100, 100)}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Dashboard Summary */}
                {view === 'summary' && (
                    <div className="fade-in">
                        <div className="stats-grid">
                            {statConfigs(entries).map(({ label, value, Icon, bg }) => (
                                <div key={label} className="card stat-card">
                                    <div className="stat-card__icon" style={{ background: bg }}>
                                        <Icon size={20} />
                                    </div>
                                    <p className="stat-card__value">{value}</p>
                                    <p className="stat-card__label">{label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Entry History */}
                        <div className="card">
                            <h3 style={{ marginBottom: '20px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <ClipboardList size={20} /> Entry History
                            </h3>
                            {entries.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
                                    <ClipboardList size={48} strokeWidth={1} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.4 }} />
                                    <p>No entries yet. Click "Daily Entry" to get started!</p>
                                </div>
                            ) : (
                                entries.map(entry => {
                                    const badge = statusBadge[entry.status] || statusBadge.pending;
                                    return (
                                        <div key={entry._id} className="entry-row">
                                            <div>
                                                <p className="entry-row__date">{entry.date}</p>
                                                <span
                                                    className="status-badge"
                                                    style={{ background: badge.bg, color: badge.color }}
                                                >
                                                    {badge.label}
                                                </span>
                                            </div>
                                            <div className="entry-row__score">
                                                {entry.score?.total ?? 0}
                                                <span style={{ fontSize: '14px', color: '#888', fontWeight: '400' }}>/100</span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}

                {/* Daily Form */}
                {view === 'form' && (
                    <DailyHabitForm onSuccess={() => { setView('summary'); fetchEntries(); }} />
                )}
            </div>
        </div>
    );
};

export default UserDashboard;
