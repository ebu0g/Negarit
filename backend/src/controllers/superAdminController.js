const pool = require('../config/db');
const bcrypt = require('bcrypt');

// Create a new Main Admin (invited by Super Admin)
exports.createMainAdmin = async (req, res) => {
  try {
    const { full_name, phone_number, email, password, region } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const q = await pool.query(
      `INSERT INTO users (full_name, phone_number, email, password, age, gender, language, location, emergency_contact, role, verified, created_at)
       VALUES ($1,$2,$3,$4,NULL,NULL,NULL,$5,NULL,'main_admin',true,NOW()) RETURNING *`,
      [full_name, phone_number, email, hashed, JSON.stringify({ region })]
    );
    res.json({ success: true, mainAdmin: q.rows[0] });
  } catch (err) {
    console.error('Create main admin error', err);
    res.status(500).json({ success: false, message: 'Failed to create main admin' });
  }
};

// List all main admins
exports.listMainAdmins = async (req, res) => {
  try {
    const q = await pool.query("SELECT * FROM users WHERE role='main_admin'");
    res.json({ success: true, mainAdmins: q.rows });
  } catch (err) {
    console.error('List main admins error', err);
    res.status(500).json({ success: false, message: 'Failed to list main admins' });
  }
};

// Suspend / reactivate a main admin
exports.toggleMainAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { action } = req.body; // 'suspend' or 'reactivate'
    if (!['suspend', 'reactivate'].includes(action)) return res.status(400).json({ message: 'Invalid action' });

    const active = action === 'reactivate';
    const q = await pool.query('UPDATE users SET active=$1 WHERE id=$2 RETURNING *', [active, adminId]);
    res.json({ success: true, admin: q.rows[0] });
  } catch (err) {
    console.error('Toggle main admin error', err);
    res.status(500).json({ success: false, message: 'Failed to toggle main admin' });
  }
};
