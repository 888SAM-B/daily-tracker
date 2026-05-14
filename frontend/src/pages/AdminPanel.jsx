import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { LogOut, UserPlus, Users, Trash2, Shield } from 'lucide-react';

const AdminPanel = () => {
    const { logout } = useAuth();
    const [users, setUsers]       = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({});

    const fetchAllUsers = async () => {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/users`);
        setUsers(res.data);
        setLoading(false);
    };

    useEffect(() => { fetchAllUsers(); }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        const { name, email, password, role, age, gender, mobile } = e.target.elements;
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
                name: name.value, 
                email: email.value, 
                password: password.value, 
                role: role.value,
                age: age.value,
                gender: gender.value,
                mobile: mobile.value
            });
            alert('User created!');
            fetchAllUsers();
            e.target.reset();
        } catch {
            alert('Error creating user');
        }
    };

    const handleAssign = async (userId, type, targetId) => {
        try {
            const payload = { userId };
            if (type === 'coach_id') payload.coachId = targetId;
            if (type === 'ap_id')    payload.apId    = targetId;
            if (type === 'role')     payload.role    = targetId;
            await axios.put(`${import.meta.env.VITE_API_URL}/users/assign`, payload);
            alert('Assignment updated');
            fetchAllUsers();
        } catch {
            alert('Error updating assignment');
        }
    };

    const handleUpdateUser = async () => {
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/users/${selectedUser._id}`, editData);
            alert('User details updated');
            setIsEditing(false);
            fetchAllUsers();
            // Update selectedUser to reflect changes in modal
            setSelectedUser({ ...selectedUser, ...editData });
        } catch {
            alert('Error updating user');
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/users/${userId}`);
            alert('User deleted');
            fetchAllUsers();
        } catch {
            alert('Error deleting user');
        }
    };

    return (
        <div className="admin-layout">
            {/* Header */}
            <header className="admin-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ background: 'var(--accent)', color: 'var(--primary)', padding: '5px 12px', borderRadius: '6px', fontWeight: '800', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Shield size={14} /> ADMIN
                    </div>
                    <h2 style={{ margin: 0, fontSize: 'clamp(15px, 3vw, 20px)' }}>28 Days Challenge Management</h2>
                </div>
                <button
                    onClick={logout}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontFamily: 'inherit', fontSize: '14px' }}
                >
                    <LogOut size={16} /> Logout
                </button>
            </header>

            <div className="admin-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '10px' }}>
                    <h1 style={{ margin: 0 }}>System Management</h1>
                    <div style={{ fontSize: '14px', color: '#666', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Users size={16} /> Total Users: <strong>{users.length}</strong>
                    </div>
                </div>

                <div className="admin-grid">
                    {/* Create User */}
                    <div className="card">
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                            <UserPlus size={20} /> Create New User
                        </h3>
                        <form onSubmit={handleCreateUser}>
                            <input name="name"     placeholder="Name"     className="input" required />
                            <input name="email"    placeholder="Email"    className="input" type="email" required />
                            <input name="password" placeholder="Password" className="input" type="password" required />
                            
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input name="age"    placeholder="Age"    className="input" type="number" style={{ flex: 1 }} />
                                <select name="gender" className="input" style={{ flex: 1 }}>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            
                            <input name="mobile"   placeholder="Mobile Number" className="input" required />

                            <select name="role" className="input">
                                <option value="user">User</option>
                                <option value="ap">AP</option>
                                <option value="coach">Coach</option>
                                <option value="mentor">Mentor</option>
                            </select>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                Create User
                            </button>
                        </form>
                    </div>

                    {/* User Directory */}
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                                <Users size={20} /> User Directory
                            </h3>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input 
                                    placeholder="Search by name..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '13px' }}
                                />
                                <select 
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value)}
                                    style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '13px', cursor: 'pointer' }}
                                >
                                    <option value="all">All Roles</option>
                                    <option value="user">User</option>
                                    <option value="ap">AP</option>
                                    <option value="coach">Coach</option>
                                    <option value="mentor">Mentor</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                        </div>
                        <div className="responsive-table-wrap">
                            <table>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--bg)' }}>
                                        <th style={{ padding: '10px' }}>Name</th>
                                        <th style={{ padding: '10px' }}>Email</th>
                                        <th style={{ padding: '10px' }}>Role</th>
                                        <th style={{ padding: '10px' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users
                                        .filter(u => {
                                            const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase());
                                            const matchesRole   = roleFilter === 'all' || u.role === roleFilter;
                                            return matchesSearch && matchesRole;
                                        })
                                        .map(u => (
                                        <tr key={u._id} style={{ borderBottom: '1px solid var(--bg)' }}>
                                            <td style={{ padding: '10px', fontWeight: '600', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => { setSelectedUser(u); setIsModalOpen(true); }}>{u.name}</td>
                                            <td style={{ padding: '10px', fontSize: '13px', color: '#666' }}>{u.email}</td>
                                            <td style={{ padding: '10px' }}>
                                                {(() => {
                                                    const roleColors = {
                                                        admin: '#3d2e6b',
                                                        user: '#1A3263',
                                                        ap: '#547792',
                                                        coach: '#2e6b5e',
                                                        mentor: '#6b4a2e'
                                                    };
                                                    return (
                                                        <span style={{ 
                                                            background: roleColors[u.role] || '#888', 
                                                            color: 'white', 
                                                            padding: '4px 10px', 
                                                            borderRadius: '6px', 
                                                            fontSize: '10px', 
                                                            fontWeight: '800',
                                                            textTransform: 'uppercase'
                                                        }}>
                                                            {u.role}
                                                        </span>
                                                    );
                                                })()}
                                            </td>
                                            <td style={{ padding: '10px' }}>
                                                {u.role !== 'admin' && (
                                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                                                        {u.role === 'user' && (
                                                            <>
                                                                <select
                                                                    value={u.coach_id || ''}
                                                                    onChange={(e) => handleAssign(u._id, 'coach_id', e.target.value)}
                                                                    style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '12px', cursor: 'pointer' }}
                                                                >
                                                                    <option value="">Select Coach</option>
                                                                    {users.filter(usr => usr.role === 'coach').map(c => (
                                                                        <option key={c._id} value={c._id}>{c.name}</option>
                                                                    ))}
                                                                </select>
                                                                <select
                                                                    value={u.ap_id || ''}
                                                                    onChange={(e) => handleAssign(u._id, 'ap_id', e.target.value)}
                                                                    style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '12px', cursor: 'pointer' }}
                                                                >
                                                                    <option value="">Select AP</option>
                                                                    {users.filter(usr => usr.role === 'ap').map(a => (
                                                                        <option key={a._id} value={a._id}>{a.name} ({a.role})</option>
                                                                    ))}
                                                                </select>
                                                            </>
                                                        )}
                                                        <button
                                                            onClick={() => handleDelete(u._id)}
                                                            style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', background: '#ff6b6b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                                                        >
                                                            <Trash2 size={13} /> Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* User Details Modal */}
            {isModalOpen && selectedUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
                    <div className="card" style={{ maxWidth: '500px', width: '100%', position: 'relative', animation: 'slideUp 0.3s ease-out' }}>
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888' }}
                        >
                            &times;
                        </button>
                        
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                            <Shield size={22} color="var(--primary)" /> {isEditing ? 'Edit User Details' : 'User Details'}
                        </h3>

                        {!isEditing ? (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '14px' }}>
                                    <div>
                                        <label style={{ color: '#888', display: 'block', marginBottom: '4px' }}>Name</label>
                                        <strong>{selectedUser.name}</strong>
                                    </div>
                                    <div>
                                        <label style={{ color: '#888', display: 'block', marginBottom: '4px' }}>Email</label>
                                        <strong>{selectedUser.email}</strong>
                                    </div>
                                    <div>
                                        <label style={{ color: '#888', display: 'block', marginBottom: '4px' }}>Age</label>
                                        <strong>{selectedUser.age || 'N/A'}</strong>
                                    </div>
                                    <div>
                                        <label style={{ color: '#888', display: 'block', marginBottom: '4px' }}>Gender</label>
                                        <strong style={{ textTransform: 'capitalize' }}>{selectedUser.gender || 'N/A'}</strong>
                                    </div>
                                    <div>
                                        <label style={{ color: '#888', display: 'block', marginBottom: '4px' }}>Mobile</label>
                                        <strong>{selectedUser.mobile || 'N/A'}</strong>
                                    </div>
                                    <div>
                                        <label style={{ color: '#888', display: 'block', marginBottom: '4px' }}>Role</label>
                                        <span style={{ 
                                            background: 'var(--bg)', 
                                            padding: '4px 10px', 
                                            borderRadius: '6px', 
                                            fontSize: '11px', 
                                            fontWeight: '800',
                                            color: 'var(--primary)'
                                        }}>
                                            {selectedUser.role.toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                                <button 
                                    className="btn btn-accent" 
                                    style={{ width: '100%', marginTop: '25px' }}
                                    onClick={() => {
                                        setEditData({ ...selectedUser });
                                        setIsEditing(true);
                                    }}
                                >
                                    Edit Details
                                </button>
                            </>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div>
                                    <label>Name</label>
                                    <input 
                                        className="input" 
                                        value={editData.name || ''} 
                                        onChange={(e) => setEditData({ ...editData, name: e.target.value })} 
                                    />
                                </div>
                                <div>
                                    <label>Email</label>
                                    <input 
                                        className="input" 
                                        value={editData.email || ''} 
                                        onChange={(e) => setEditData({ ...editData, email: e.target.value })} 
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label>Age</label>
                                        <input 
                                            type="number"
                                            className="input" 
                                            value={editData.age || ''} 
                                            onChange={(e) => setEditData({ ...editData, age: e.target.value })} 
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label>Gender</label>
                                        <select 
                                            className="input" 
                                            value={editData.gender || ''} 
                                            onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                                        >
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label>Mobile</label>
                                    <input 
                                        className="input" 
                                        value={editData.mobile || ''} 
                                        onChange={(e) => setEditData({ ...editData, mobile: e.target.value })} 
                                    />
                                </div>
                                <div>
                                    <label>Role</label>
                                    {selectedUser.role === 'admin' ? (
                                        <p style={{ fontSize: '13px', color: '#888', fontStyle: 'italic' }}>Admin role cannot be changed</p>
                                    ) : (
                                        <select 
                                            className="input" 
                                            value={editData.role || ''} 
                                            onChange={(e) => setEditData({ ...editData, role: e.target.value })}
                                        >
                                            <option value="user">User</option>
                                            <option value="ap">AP</option>
                                            <option value="coach">Coach</option>
                                            <option value="mentor">Mentor</option>
                                        </select>
                                    )}
                                </div>
                                
                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleUpdateUser}>Save Changes</button>
                                    <button className="btn" style={{ flex: 1, background: '#eee' }} onClick={() => setIsEditing(false)}>Cancel</button>
                                </div>
                            </div>
                        )}

                        {!isEditing && (
                            <button 
                                className="btn" 
                                style={{ width: '100%', marginTop: '10px', background: '#eee' }}
                                onClick={() => setIsModalOpen(false)}
                            >
                                Close
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPanel;
