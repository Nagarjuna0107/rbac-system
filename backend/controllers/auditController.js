const db = require('../config/db');

const getLogs = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT audit_logs.*, users.name as user_name FROM audit_logs LEFT JOIN users ON audit_logs.user_id = users.id ORDER BY audit_logs.timestamp DESC LIMIT 100'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getLogs };
