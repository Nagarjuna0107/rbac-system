const bcrypt = require('bcrypt');
const db = require('../config/db');

const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT users.id, users.name, users.email, roles.name as role, users.created_at FROM users JOIN roles ON users.role_id = roles.id'
    );
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [req.user.id, 'Viewed all users', 'users']);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT users.id, users.name, users.email, roles.name as role, users.created_at FROM users JOIN roles ON users.role_id = roles.id WHERE users.id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'User not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const updateUser = async (req, res) => {
  const { name, email, role_id } = req.body;
  try {
    await db.query('UPDATE users SET name=?, email=?, role_id=? WHERE id=?', [name, email, role_id, req.params.id]);
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [req.user.id, `Updated user ID ${req.params.id}`, 'users']);
    res.json({ message: 'User updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [req.user.id, `Deleted user ID ${req.params.id}`, 'users']);
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT users.id, users.name, users.email, roles.name as role, users.created_at FROM users JOIN roles ON users.role_id = roles.id WHERE users.id = ?',
      [req.user.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getProfile };
