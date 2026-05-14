import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [entries, setEntries] = useState([]);

    useEffect(() => {
        const fetchUsers = async () => {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/users`);
            setUsers(res.data);
        };
        fetchUsers();
    }, []);

    const fetchUserEntries = async (userId) => {
        // We'd need an endpoint for this, or reuse history with query params
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/entries/history?userId=${userId}`);
        setEntries(res.data);
        setSelectedUser(userId);
    };

    const handleApprove = async (entryId) => {
        await axios.put(`${import.meta.env.VITE_API_URL}/entries/approve/${entryId}`);
        // Refresh entries
        fetchUserEntries(selectedUser);
    };

    return (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
                <div className="card">
                    <h3>Assigned Users</h3>
                    <div style={{ marginTop: '20px' }}>
                        {users.map(u => (
                            <div 
                                key={u._id} 
                                onClick={() => fetchUserEntries(u._id)}
                                style={{ 
                                    padding: '10px', 
                                    cursor: 'pointer', 
                                    background: selectedUser === u._id ? 'var(--bg)' : 'transparent',
                                    borderRadius: '8px'
                                }}
                            >
                                {u.name} ({u.email})
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h3>Entries for {users.find(u => u._id === selectedUser)?.name || '...'}</h3>
                    <div style={{ marginTop: '20px' }}>
                        {entries.map(entry => (
                            <div key={entry._id} className="glass" style={{ padding: '15px', marginBottom: '15px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Date: {entry.date}</span>
                                    <span style={{ fontWeight: 'bold' }}>Score: {entry.score?.total}</span>
                                </div>
                                <div style={{ marginTop: '10px' }}>
                                    Status: <span style={{ color: entry.status === 'approved' ? 'green' : 'orange' }}>{entry.status.toUpperCase()}</span>
                                </div>
                                {entry.status === 'pending' && (
                                    <button 
                                        className="btn btn-accent" 
                                        style={{ marginTop: '10px' }}
                                        onClick={() => handleApprove(entry._id)}
                                    >
                                        Approve
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserList;
