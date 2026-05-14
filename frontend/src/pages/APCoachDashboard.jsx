import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { LogOut, Users, Clock, Pill, Brain, Target, Menu, X, CalendarDays, Settings2 } from 'lucide-react';

const WEEK = 2;

const SupplementInputs = ({ name, value, onChange }) => {
    const inputs = useRef([]);

    const handleChange = (index, e) => {
        const newValue = [...value];
        newValue[index] = parseInt(e.target.value) || 0;
        onChange(name, newValue);
        // Advance focus synchronously before React re-renders
        if (e.target.value && index < 2) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyUp = (index, e) => {
        // Only backspace navigation
        if (e.key === 'Backspace' && !e.target.value && index > 0) inputs.current[index - 1].focus();
    };

    return (
        <div style={{ display: 'flex', gap: '8px' }}>
            {[0, 1, 2].map(idx => (
                <input
                    key={idx}
                    ref={el => inputs.current[idx] = el}
                    type="text"
                    maxLength="1"
                    className="input"
                    style={{ textAlign: 'center', width: '45px', marginBottom: 0 }}
                    value={value[idx] === 0 ? '' : value[idx] || ''}
                    onChange={(e) => handleChange(idx, e)}
                    onKeyUp={(e) => handleKeyUp(idx, e)}
                    placeholder={idx === 0 ? 'M' : idx === 1 ? 'A' : 'N'}
                />
            ))}
        </div>
    );
};

const APCoachDashboard = () => {
    const { user, logout } = useAuth();
    const [users, setUsers]                     = useState([]);
    const [selectedUser, setSelectedUser]       = useState(null);
    const [entries, setEntries]                 = useState([]);
    const [activeEntry, setActiveEntry]         = useState(null);
    const [scoreForm, setScoreForm]             = useState({ total: 0, feedback: '' });
    const [prescribedConfig, setPrescribedConfig] = useState(null);
    const [view, setView]                       = useState('entries');
    const [sidebarOpen, setSidebarOpen]         = useState(false);

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/users`).then(r => setUsers(r.data)).catch(() => {});
    }, []);

    const selectUser = async (user) => {
        setSelectedUser(user);
        setActiveEntry(null);
        setView('entries');
        setSidebarOpen(false);
        const [entriesRes, configRes] = await Promise.all([
            axios.get(`${import.meta.env.VITE_API_URL}/entries/user/${user._id}`),
            axios.get(`${import.meta.env.VITE_API_URL}/config/user/${user._id}/week/${WEEK}`)
        ]);
        setEntries(entriesRes.data);
        setPrescribedConfig(configRes.data?.config || null);
    };

    const handleConfigChange = (key, value) => {
        setPrescribedConfig(prev => ({ ...prev, [key]: value }));
    };

    const saveConfig = async () => {
        await axios.post(`${import.meta.env.VITE_API_URL}/config/user/${selectedUser._id}`, {
            week: WEEK, config: prescribedConfig
        });
        alert('Prescribed targets saved!');
        setView('entries');
    };

    const submitScore = async (entryId) => {
        await axios.put(`${import.meta.env.VITE_API_URL}/entries/score/${entryId}`, scoreForm);
        setActiveEntry(null);
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/entries/user/${selectedUser._id}`);
        setEntries(res.data);
        alert('Score saved!');
    };

    const statusColor = { pending: '#FAB95B', approved: '#27ae60', rejected: '#e74c3c', reviewed: '#547792' };

    return (
        <div className="layout">
            {/* Mobile header */}
            <div className="mobile-header">
                <button className="hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
                    {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
                <span className="mobile-header__brand">AP / Coach</span>
                <button className="hamburger" onClick={logout} aria-label="Logout">
                    <LogOut size={20} color="#ff6b6b" />
                </button>
            </div>

            {/* Overlay */}
            <div className={`sidebar-overlay${sidebarOpen ? ' sidebar-overlay--open' : ''}`} onClick={() => setSidebarOpen(false)} />

            {/* Sidebar: User List */}
            <aside className={`sidebar sidebar--wide${sidebarOpen ? ' sidebar--open' : ''}`}>
                <div className="sidebar__brand">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Users size={18} /> Assigned Users
                    </h3>
                </div>

                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {users.map(u => (
                        <div
                            key={u._id}
                            className="user-list-item"
                            onClick={() => selectUser(u)}
                            style={{
                                background: selectedUser?._id === u._id ? 'rgba(250,185,91,0.2)' : 'rgba(255,255,255,0.05)',
                                border: selectedUser?._id === u._id ? '1px solid var(--accent)' : '1px solid transparent',
                            }}
                        >
                            <p style={{ fontWeight: '700', marginBottom: '2px' }}>{u.name}</p>
                            <p style={{ fontSize: '12px', opacity: 0.7 }}>{u.email}</p>
                        </div>
                    ))}
                </div>

                <button className="sidebar__logout" onClick={logout}>
                    <LogOut size={18} /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                {!selectedUser ? (
                    <div style={{ textAlign: 'center', marginTop: '100px', opacity: 0.5 }}>
                        <Users size={56} strokeWidth={1} style={{ margin: '0 auto 16px', display: 'block' }} />
                        <p>Select a user to begin monitoring</p>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="page-header">
                            <div>
                                <h2>{selectedUser.name}</h2>
                                <p style={{ color: '#888', fontSize: '13px' }}>Monitoring &amp; Evaluation</p>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => setView('entries')}>
                                    <CalendarDays size={16} /> Review Entries
                                </button>
                                <button className="btn btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => setView('config')}>
                                    <Settings2 size={16} /> Set Targets
                                </button>
                            </div>
                        </div>

                        {/* Entries View */}
                        {view === 'entries' && (
                            <div>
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
                                                {entry.status === 'pending' && user?.role === 'coach' && (
                                                    <button className="btn btn-accent" style={{ marginTop: '6px', padding: '8px 14px' }} onClick={() => setActiveEntry(entry)}>
                                                        Assign Score
                                                    </button>
                                                )}
                                                {entry.status === 'pending' && user?.role === 'ap' && (
                                                    <button className="btn btn-accent" style={{ marginTop: '6px', padding: '8px 14px' }} onClick={() => setActiveEntry(entry)}>
                                                        Validate & Score
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Entry details */}
                                        <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', fontSize: '13px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
                                            <div>
                                                <h5 style={{ marginBottom: '8px', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <Clock size={14} /> Routine
                                                </h5>
                                                {(() => {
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
                                                            isCorrect = val <= target || !target; // Usually wakeup should be <= target
                                                            if (label.toLowerCase().includes('bed')) isCorrect = val <= target || !target;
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
                                                        <>
                                                            {renderVal('Wake', entry.routine?.wakeupTime, prescribedConfig?.wakeupTime, 'time')}
                                                            {renderVal('Bed', entry.routine?.bedTime, prescribedConfig?.bedTime, 'time')}
                                                            {renderVal('Miracle', entry.routine?.miracleMorning, prescribedConfig?.miracleMorning, 'bool')}
                                                            {renderVal('Screen', entry.routine?.screenOffDuration, prescribedConfig?.screenOffDuration, 'num_min')}
                                                            {renderVal('Reading', entry.routine?.readingTime, prescribedConfig?.readingTime, 'num_min')}
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                            <div>
                                                <h5 style={{ marginBottom: '8px', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <Pill size={14} /> Supplements
                                                </h5>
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
                                                <h5 style={{ marginBottom: '8px', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <Brain size={14} /> Mindset & Health
                                                </h5>
                                                {(() => {
                                                    const renderVal = (label, val, target, type = 'num_min') => {
                                                        let isCorrect = type === 'num_max' ? (val || 0) <= (target || 0) : (val || 0) >= (target || 0);
                                                        if (type === 'bool') isCorrect = val === 'C' || val === true;
                                                        const color = isCorrect ? '#27ae60' : '#e74c3c';
                                                        return (
                                                            <p key={label} style={{ marginBottom: '4px' }}>
                                                                {label}: <strong style={{ color }}>{val}</strong>
                                                                {target !== undefined && <span style={{ fontSize: '10px', color: '#999', marginLeft: '4px' }}>({target})</span>}
                                                            </p>
                                                        );
                                                    };
                                                    return (
                                                        <>
                                                            {renderVal('Listening', entry.peopleSkills?.listening, prescribedConfig?.listening)}
                                                            {renderVal('Appreciation', entry.peopleSkills?.appreciation, prescribedConfig?.appreciation)}
                                                            {renderVal('Negatives', entry.peopleSkills?.negativeCount, prescribedConfig?.negativeCount, 'num_max')}
                                                            {renderVal('Gift Audio', entry.peopleSkills?.giftAudio, prescribedConfig?.giftAudio, 'bool')}
                                                            {renderVal('Water', entry.health?.waterIntake, prescribedConfig?.waterIntake)}
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </div>

                                        {/* Score form */}
                                        {activeEntry?._id === entry._id && (
                                            <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '12px', border: '1.5px solid var(--accent)' }}>
                                                <h4 style={{ marginBottom: '10px' }}>Assign Marks</h4>
                                                <input
                                                    type="number"
                                                    placeholder="Score (0-100)"
                                                    className="input"
                                                    onChange={(e) => setScoreForm({ ...scoreForm, total: parseInt(e.target.value) })}
                                                />
                                                <textarea
                                                    placeholder="Feedback / Comments"
                                                    className="input"
                                                    style={{ minHeight: '80px' }}
                                                    onChange={(e) => setScoreForm({ ...scoreForm, feedback: e.target.value })}
                                                />
                                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => submitScore(entry._id)}>Submit Review</button>
                                                    <button className="btn" style={{ background: '#eee' }} onClick={() => setActiveEntry(null)}>Cancel</button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Config View */}
                        {view === 'config' && prescribedConfig && (
                            <div className="card fade-in">
                                <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Settings2 size={20} /> Target Config for {selectedUser.name}
                                </h3>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
                                    <div>
                                        <h4 style={{ color: 'var(--secondary)', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Clock size={16} /> Routine
                                        </h4>
                                        <label>Wakeup Time</label>
                                        <input type="time" className="input" value={prescribedConfig.wakeupTime} onChange={(e) => handleConfigChange('wakeupTime', e.target.value)} />
                                        <label>Bedtime</label>
                                        <input type="time" className="input" value={prescribedConfig.bedTime} onChange={(e) => handleConfigChange('bedTime', e.target.value)} />
                                        <label>Screen-off (mins)</label>
                                        <input type="number" className="input" value={prescribedConfig.screenOffDuration} onChange={(e) => handleConfigChange('screenOffDuration', parseInt(e.target.value))} />
                                        <label>Reading (mins)</label>
                                        <input type="number" className="input" value={prescribedConfig.readingTime} onChange={(e) => handleConfigChange('readingTime', parseInt(e.target.value))} />
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                                            <input type="checkbox" checked={prescribedConfig.miracleMorning} onChange={(e) => handleConfigChange('miracleMorning', e.target.checked)} />
                                            Miracle Morning?
                                        </label>
                                    </div>

                                    <div>
                                        <h4 style={{ color: 'var(--secondary)', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Pill size={16} /> Supplements [M, A, N]
                                        </h4>
                                        {['protein', 'dailyPlus', 'omega3', 'fiber', 'amalaki', 'preProbiotics', 'vitB', 'milkThistle'].map(sup => (
                                            <div key={sup} style={{ marginBottom: '12px' }}>
                                                <label style={{ fontSize: '13px' }}>{sup}</label>
                                                <SupplementInputs
                                                    name={sup}
                                                    value={prescribedConfig[sup] || [0, 0, 0]}
                                                    onChange={(name, val) => handleConfigChange(name, val)}
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div>
                                        <h4 style={{ color: 'var(--secondary)', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Target size={16} /> Metrics
                                        </h4>
                                        <label>Water Intake (L)</label>
                                        <input type="number" step="0.1" className="input" value={prescribedConfig.waterIntake} onChange={(e) => handleConfigChange('waterIntake', parseFloat(e.target.value))} />
                                        <label>Listening Target</label>
                                        <input type="number" className="input" value={prescribedConfig.listening} onChange={(e) => handleConfigChange('listening', parseInt(e.target.value))} />
                                        <label>Appreciation Target</label>
                                        <input type="number" className="input" value={prescribedConfig.appreciation} onChange={(e) => handleConfigChange('appreciation', parseInt(e.target.value))} />
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                                            <input type="checkbox" checked={prescribedConfig.giftAudio} onChange={(e) => handleConfigChange('giftAudio', e.target.checked)} />
                                            Gift Audio?
                                        </label>
                                    </div>
                                </div>

                                <button className="btn btn-primary" style={{ marginTop: '40px', width: '100%' }} onClick={saveConfig}>
                                    Save Targets
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default APCoachDashboard;
