import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
    LayoutDashboard, 
    CheckCircle, 
    ClipboardList, 
    Users, 
    Settings,
    LogOut 
} from 'lucide-react';
import DailyHabitForm from '../components/DailyHabitForm';
import UserList from '../components/UserList';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({ totalScore: 0, entries: [] });
    const [view, setView] = useState('summary'); // 'summary' or 'form'

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/entries/history`);
                setStats({ entries: res.data, totalScore: res.data.reduce((acc, curr) => acc + (curr.score?.total || 0), 0) });
            } catch (err) {
                console.error(err);
            }
        };
        if (user.role === 'user') fetchStats();
    }, [user]);

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <div style={{ width: '250px', background: 'var(--primary)', color: 'white', padding: '20px' }}>
                <h2 style={{ marginBottom: '40px', color: 'var(--accent)' }}>28 Days Challenge</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div 
                        onClick={() => setView('summary')}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: view === 'summary' ? 'var(--accent)' : 'white' }}
                    >
                        <LayoutDashboard size={20} /> Dashboard
                    </div>
                    {user.role === 'user' && (
                        <div 
                            onClick={() => setView('form')}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: view === 'form' ? 'var(--accent)' : 'white' }}
                        >
                            <ClipboardList size={20} /> Daily Form
                        </div>
                    )}
                    {(['ap', 'coach', 'mentor'].includes(user.role)) && (
                        <div 
                            onClick={() => setView('users')}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: view === 'users' ? 'var(--accent)' : 'white' }}
                        >
                            <Users size={20} /> Assigned Users
                        </div>
                    )}
                    <div 
                        onClick={logout}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginTop: 'auto', color: '#ff6b6b' }}
                    >
                        <LogOut size={20} /> Logout
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <div>
                        <h1>Hello, {user.name}</h1>
                        <p style={{ color: 'var(--secondary)' }}>Role: {user.role.toUpperCase()}</p>
                    </div>
                    <div className="card glass" style={{ padding: '10px 20px' }}>
                        <p>Total Score: <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{stats.totalScore} / 700</span></p>
                    </div>
                </header>

                {view === 'summary' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
                        {user.role === 'user' && (
                            <>
                                <div className="card">
                                    <h3>Recent Activity</h3>
                                    <div style={{ marginTop: '20px' }}>
                                        {stats.entries.slice(0, 5).map(entry => (
                                            <div key={entry._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                                                <span>{entry.date}</span>
                                                <span style={{ color: 'var(--secondary)' }}>Score: {entry.score?.total || 0}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="card">
                                    <h3>Habit Summary</h3>
                                    <p style={{ marginTop: '20px', color: '#666' }}>Your progress charts will appear here.</p>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {view === 'form' && (
                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                        <DailyHabitForm onSuccess={() => setView('summary')} />
                    </div>
                )}

                {view === 'users' && (
                    <UserList />
                )}
            </div>
        </div>
    );
};

export default Dashboard;
