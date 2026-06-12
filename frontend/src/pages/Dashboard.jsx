import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('resources');
  const [users, setUsers] = useState([]);
  const [resources, setResources] = useState([]);
  const [logs, setLogs] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddResource, setShowAddResource] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role_id: 3 });
  const [newResource, setNewResource] = useState({ title: '', content: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (tab === 'users' && (user.role === 'Admin' || user.role === 'Manager')) fetchUsers();
    if (tab === 'resources') fetchResources();
    if (tab === 'logs' && user.role === 'Admin') fetchLogs();
  }, [tab]);

  const fetchUsers = async () => {
    const res = await axios.get('/api/users');
    setUsers(res.data);
  };

  const fetchResources = async () => {
    const res = await axios.get('/api/resources');
    setResources(res.data);
  };

  const fetchLogs = async () => {
    const res = await axios.get('/api/audit-logs');
    setLogs(res.data);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/auth/register', newUser);
      setMsg('User created successfully.');
      setShowAddUser(false);
      fetchUsers();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error creating user.');
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/resources', newResource);
      setMsg('Resource created.');
      setShowAddResource(false);
      fetchResources();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    await axios.delete(`/api/users/${id}`);
    fetchUsers();
  };

  const handleDeleteResource = async (id) => {
    if (!confirm('Delete this resource?')) return;
    await axios.delete(`/api/resources/${id}`);
    fetchResources();
  };

  const tabs = [
    { key: 'resources', label: '📁 Resources', roles: ['Admin', 'Manager', 'User'] },
    { key: 'users', label: '👥 Users', roles: ['Admin', 'Manager'] },
    { key: 'logs', label: '📋 Audit Logs', roles: ['Admin'] },
  ].filter(t => t.roles.includes(user.role));

  return (
    <>
      <Navbar />
      <div className="container">
        {msg && <div className="card" style={{ color: '#27ae60', padding: '0.75rem 1.5rem' }}>{msg} <button onClick={() => setMsg('')} style={{ background: 'none', color: '#888', marginLeft: '1rem' }}>✕</button></div>}

        {/* Stats */}
        <div className="stats">
          <div className="stat-card">
            <div className="stat-number">{resources.length}</div>
            <div className="stat-label">Resources</div>
          </div>
          {(user.role === 'Admin' || user.role === 'Manager') && (
            <div className="stat-card">
              <div className="stat-number">{users.length || '—'}</div>
              <div className="stat-label">Users</div>
            </div>
          )}
          <div className="stat-card">
            <div className="stat-number" style={{ textTransform: 'capitalize' }}>{user.role}</div>
            <div className="stat-label">Your Role</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {tabs.map(t => (
            <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Resources Tab */}
        {tab === 'resources' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Resources</h2>
              {(user.role === 'Admin' || user.role === 'Manager') && (
                <button className="btn-success" onClick={() => setShowAddResource(true)}>+ Add Resource</button>
              )}
            </div>
            <table>
              <thead><tr><th>Title</th><th>Content</th><th>Created By</th><th>Date</th>{user.role === 'Admin' && <th>Action</th>}</tr></thead>
              <tbody>
                {resources.map(r => (
                  <tr key={r.id}>
                    <td><strong>{r.title}</strong></td>
                    <td>{r.content || '—'}</td>
                    <td>{r.created_by_name || '—'}</td>
                    <td>{new Date(r.created_at).toLocaleDateString()}</td>
                    {user.role === 'Admin' && <td><button className="btn-danger" style={{ padding: '4px 10px' }} onClick={() => handleDeleteResource(r.id)}>Delete</button></td>}
                  </tr>
                ))}
                {!resources.length && <tr><td colSpan="5" style={{ textAlign: 'center', color: '#aaa', padding: '2rem' }}>No resources yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>User Management</h2>
              {user.role === 'Admin' && (
                <button className="btn-success" onClick={() => setShowAddUser(true)}>+ Add User</button>
              )}
            </div>
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th>{user.role === 'Admin' && <th>Action</th>}</tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role?.toLowerCase()}`}>{u.role}</span></td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    {user.role === 'Admin' && (
                      <td>
                        {u.id !== user.id && (
                          <button className="btn-danger" style={{ padding: '4px 10px' }} onClick={() => handleDeleteUser(u.id)}>Delete</button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Audit Logs Tab */}
        {tab === 'logs' && (
          <div className="card">
            <h2>Audit Logs</h2>
            <table>
              <thead><tr><th>User</th><th>Action</th><th>Resource</th><th>Timestamp</th></tr></thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id}>
                    <td>{l.user_name || 'System'}</td>
                    <td>{l.action}</td>
                    <td>{l.resource}</td>
                    <td>{new Date(l.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
                {!logs.length && <tr><td colSpan="4" style={{ textAlign: 'center', color: '#aaa', padding: '2rem' }}>No logs yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Add New User</h3>
            <form onSubmit={handleAddUser}>
              <div className="form-group"><label>Name</label><input value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} required /></div>
              <div className="form-group"><label>Email</label><input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required /></div>
              <div className="form-group"><label>Password</label><input type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required /></div>
              <div className="form-group">
                <label>Role</label>
                <select value={newUser.role_id} onChange={e => setNewUser({...newUser, role_id: parseInt(e.target.value)})}>
                  <option value={1}>Admin</option>
                  <option value={2}>Manager</option>
                  <option value={3}>User</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAddUser(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Resource Modal */}
      {showAddResource && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Add Resource</h3>
            <form onSubmit={handleAddResource}>
              <div className="form-group"><label>Title</label><input value={newResource.title} onChange={e => setNewResource({...newResource, title: e.target.value})} required /></div>
              <div className="form-group"><label>Content</label><textarea value={newResource.content} onChange={e => setNewResource({...newResource, content: e.target.value})} /></div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAddResource(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
