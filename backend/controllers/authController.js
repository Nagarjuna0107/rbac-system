const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const register = async (req, res) => {
  const { name, email, password, role_id } = req.body;
  if (!name || !email || !password || !role_id)
    return res.status(400).json({ message: 'All fields are required.' });

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ message: 'Email already registered.' });

    const hashed = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (name, email, password, role_id) VALUES (?, ?, ?, ?)', [name, email, hashed, role_id]);

    // Audit log
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [null, `New user registered: ${email}`, 'users']);

    res.status(201).json({ message: 'User registered successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password are required.' });

  try {
    const [rows] = await db.query(
      'SELECT users.*, roles.name as role FROM users JOIN roles ON users.role_id = roles.id WHERE users.email = ?',
      [email]
    );
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials.' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials.' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });

    // Audit log
    await db.query('INSERT INTO audit_logs (user_id, action, resource) VALUES (?, ?, ?)', [user.id, 'User logged in', 'auth']);

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { register, login };
