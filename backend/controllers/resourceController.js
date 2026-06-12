const db = require('../config/db');

const getAllResources = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT resources.*, users.name as created_by_name FROM resources LEFT JOIN users ON resources.created_by = users.id'
    );
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [req.user.id, 'Viewed all resources', 'resources']);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const createResource = async (req, res) => {
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required.' });
  try {
    await db.query('INSERT INTO resources (title, content, created_by) VALUES (?, ?, ?)', [title, content, req.user.id]);
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [req.user.id, `Created resource: ${title}`, 'resources']);
    res.status(201).json({ message: 'Resource created.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const deleteResource = async (req, res) => {
  try {
    await db.query('DELETE FROM resources WHERE id = ?', [req.params.id]);
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [req.user.id, `Deleted resource ID ${req.params.id}`, 'resources']);
    res.json({ message: 'Resource deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getAllResources, createResource, deleteResource };
