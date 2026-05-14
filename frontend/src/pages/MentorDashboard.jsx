import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { LogOut, BarChart2, ClipboardList, Award, Clock, CheckCircle, Menu, X, Users, CalendarDays } from 'lucide-react';

const statConfigs = (entries, totalScore, avgScore) => [
    { label: 'Total Entries',  value: entries.length,                                      Icon: ClipboardList, bg: '#e8f4fd' },
    { label: 'Weekly Total',   value: totalScore,                                           Icon: Award,         bg: '#fff3cd' },
    { label: 'Avg Score/Day',  value: avgScore,                                             Icon: BarChart2,     bg: '#d1e7dd' },
    { label: 'Approved',       value: entries.filter(e => e.status === 'approved').length,  Icon: CheckCircle,   bg: '#d1e7dd' },
    { label: 'Pending',        value: entries.filter(e => e.status === 'pending').length,   Icon: Clock,         bg: '#fff3cd' },
];

const statusColor = { pending: '#FAB95B', approved: '#27ae60', rejected: '#e74c3c', reviewed: '#547792' };

const MentorDashboard = () => {
    const { logout } = useAuth();
    const [users, setUsers]               = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [entries, setEntries]           = useState([]);
    const [sidebarOpen, setSidebarOpen]   = useState(false);

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/users`).then(r => setUsers(r.data)).catch(() => {});
    }, []);

    const [prescribedConfig, setPrescribedConfig] = useState(null);

    const selectUser = async (u) => {
        setSelectedUser(u);
        setSidebarOpen(false);
        const [entriesRes, configRes] = await Promise.all([
            axios.get(`${import.meta.env.VITE_API_URL}/entries/user/${u._id}`),
            axios.get(`${import.meta.env.VITE_API_URL}/config/user/${u._id}/week/2`) 
        ]);
        setEntries(entriesRes.data);
        setPrescribedConfig(configRes.data?.config || null);
    };

    const totalScore = entries.reduce((acc, e) => acc + (e.score?.total || 0), 0);
    const avgScore   = entries.length ? Math.round(totalScore / entries.length) : 0;

    const formatTime12h = (time24) => {
        if (!time24 || typeof time24 !== 'string' || !time24.includes(':')) return time24;
        const [hours, minutes] = time24.split(':');
        let h = parseInt(hours);
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${h}:${minutes} ${ampm}`;
    };

    const renderVal = (label, val, target, type = 'text') => {
        let isCorrect = false;
        let displayVal = val;
        let displayTarget = target;

        if (type === 'time') {
            displayVal = formatTime12h(val);
            displayTarget = formatTime12h(target);
            isCorrect = val <= target || !target;
        } else if (type === 'num_min') {
            isCorrect = (val || 0) >= (target || 0);
        } else if (type === 'num_max') {
            isCorrect = (val || 0) <= (target || 0);
        } else if (type === 'bool') {
            isCorrect = val === 'P' || val === 'C' || val === true;
        }

        const color = isCorrect ? '#27ae60' : '#e74c3c';
        return (
            <p key={label} style={{ marginBottom: '4px' }}>
                {label}: <strong style={{ color }}>{displayVal || '—'}</strong> 
                {target !== undefined && <span style={{ fontSize: '10px', color: '#999', marginLeft: '4px' }}>({displayTarget})</span>}
            </p>
        );
    };

    return (
        <div className="layout">
            {/* Mobile header */}
            <div className="mobile-header">
                <button className="hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
                    {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
                <span className="mobile-header__brand">Mentor View</span>
                <button className="hamburger" onClick={logout} aria-label="Logout">
                    <LogOut size={20} color="#ff6b6b" />
                </button>
            </div>

            {/* Overlay */}
            <div className={`sidebar-overlay${sidebarOpen ? ' sidebar-overlay--open' : ''}`} onClick={() => setSidebarOpen(false)} />

            {/* Sidebar */}
            <aside className={`sidebar sidebar--wide${sidebarOpen ? ' sidebar--open' : ''}`} style={{ background: '#6b4a2e' }}>
                <div className="sidebar__brand">
                    <h3 style={{ color: '#FAB95B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BarChart2 size={18} /> Mentor View
                    </h3>
                    <p>28 Days Challenge</p>
                </div>

                <p style={{ fontSize: '11px', opacity: 0.5, marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    User Directory
                </p>

                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {users.map(u => (
                        <div
                            key={u._id}
                            className="user-list-item"
                            onClick={() => selectUser(u)}
                            style={{
                                background: selectedUser?._id === u._id ? 'rgba(250,185,91,0.2)' : 'rgba(255,255,255,0.05)',
                                border: selectedUser?._id === u._id ? '1px solid #FAB95B' : '1px solid transparent',
                            }}
                        >
                            <p style={{ fontWeight: '700', fontSize: '14px' }}>{u.name}</p>
                            <p style={{ fontSize: '11px', opacity: 0.6 }}>{u.email}</p>
                        </div>
                    ))}
                </div>

                <button className="sidebar__logout" onClick={logout}>
                    <LogOut size={16} /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                <h2 style={{ marginBottom: '8px' }}>Analytics Overview</h2>
                <p style={{ color: '#888', marginBottom: '32px' }}>
                    Read-only monitor view
                </p>

                {!selectedUser ? (
                    <div className="card">
                        <h3 style={{ marginBottom: '20px', color: '#FAB95B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Users size={20} /> All Registered Users
                        </h3>
                        <div className="responsive-table-wrap">
                            <table>
                                <thead>
                                    <tr style={{ background: 'rgba(250,185,91,0.1)', textAlign: 'left' }}>
                                        {['Name', 'Email', 'Role', 'Mobile', 'Action'].map(h => (
                                            <th key={h} style={{ padding: '12px', fontWeight: '700', color: '#FAB95B' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '12px', fontWeight: '600' }}>{u.name}</td>
                                            <td style={{ padding: '12px', opacity: 0.7 }}>{u.email}</td>
                                            <td style={{ padding: '12px' }}>
                                                <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', textTransform: 'uppercase' }}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td style={{ padding: '12px', opacity: 0.7 }}>{u.mobile || '—'}</td>
                                            <td style={{ padding: '12px' }}>
                                                <button 
                                                    onClick={() => selectUser(u)}
                                                    style={{ background: '#FAB95B', color: '#6b4a2e', border: 'none', padding: '4px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                                                >
                                                    View Analytics
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Stats */}
                        <div className="stats-grid" style={{ marginBottom: '28px' }}>
                            {statConfigs(entries, totalScore, avgScore).map(({ label, value, Icon, bg }) => (
                                <div key={label} className="card stat-card" style={{ background: bg }}>
                                    <div className="stat-card__icon" style={{ background: 'rgba(255,255,255,0.6)' }}>
                                        <Icon size={20} />
                                    </div>
                                    <p className="stat-card__value">{value}</p>
                                    <p className="stat-card__label">{label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Back Button */}
                        <button 
                            onClick={() => setSelectedUser(null)}
                            style={{ marginBottom: '16px', background: 'none', border: 'none', color: '#FAB95B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}
                        >
                            &larr; Back to All Users
                        </button>

                        {/* Entries Display */}
                        {entries.map(entry => (
                            <div key={entry._id} className="card" style={{ marginBottom: '16px', borderLeft: `5px solid ${statusColor[entry.status]}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                                    <div>
                                        <p style={{ fontWeight: '700', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <CalendarDays size={15} /> {entry.date}
                                        </p>
                                        <p style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>Status: {entry.status.toUpperCase()}</p>
                                        {entry.ap_id && (
                                            <p style={{ fontSize: '11px', color: 'var(--primary)', marginTop: '4px', fontWeight: '600' }}>
                                                Validator: {entry.ap_id.name}
                                            </p>
                                        )}
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ fontSize: '20px', fontWeight: '800' }}>{entry.score?.total || 0}/100</p>
                                    </div>
                                </div>

                                <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', fontSize: '13px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
                                    <div>
                                        <h5 style={{ marginBottom: '8px', color: '#FAB95B' }}>Routine</h5>
                                        {renderVal('Wake', entry.routine?.wakeupTime, prescribedConfig?.wakeupTime, 'time')}
                                        {renderVal('Bed', entry.routine?.bedTime, prescribedConfig?.bedTime, 'time')}
                                        {renderVal('Miracle', entry.routine?.miracleMorning, prescribedConfig?.miracleMorning, 'bool')}
                                        {renderVal('Screen', entry.routine?.screenOffDuration, prescribedConfig?.screenOffDuration, 'num_min')}
                                        {renderVal('Reading', entry.routine?.readingTime, prescribedConfig?.readingTime, 'num_min')}
                                    </div>
                                    <div>
                                        <h5 style={{ marginBottom: '8px', color: '#FAB95B' }}>Supplements</h5>
                                        {Object.entries(entry.supplements || {}).map(([s, val]) => {
                                            const target = prescribedConfig?.[s] || [0, 0, 0];
                                            const isMatch = JSON.stringify(val.map(v => parseInt(v) || 0)) === JSON.stringify(target);
                                            return (
                                                <p key={s} style={{ fontSize: '12px', marginBottom: '4px' }}>
                                                    {s}: <strong style={{ color: isMatch ? '#27ae60' : '#e74c3c' }}>{Array.isArray(val) ? val.join('-') : val}</strong>
                                                    <span style={{ fontSize: '10px', color: '#999', marginLeft: '4px' }}>({target.join('-')})</span>
                                                </p>
                                            );
                                        })}
                                    </div>
                                    <div>
                                        <h5 style={{ marginBottom: '8px', color: '#FAB95B' }}>Mindset & Health</h5>
                                        {renderVal('Listening', entry.peopleSkills?.listening, prescribedConfig?.listening)}
                                        {renderVal('Appreciation', entry.peopleSkills?.appreciation, prescribedConfig?.appreciation)}
                                        {renderVal('Negatives', entry.peopleSkills?.negativeCount, prescribedConfig?.negativeCount, 'num_max')}
                                        {renderVal('Gift Audio', entry.peopleSkills?.giftAudio, prescribedConfig?.giftAudio, 'bool')}
                                        {renderVal('Water', entry.health?.waterIntake, prescribedConfig?.waterIntake)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
};

export default MentorDashboard;
