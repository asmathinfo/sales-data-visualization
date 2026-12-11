const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const admin = await Admin.findOne({ username });
  if (!admin) return res.status(401).json({ message: 'Invalid username or password' });

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) return res.status(401).json({ message: 'Invalid username or password' });

  const token = jwt.sign({ username: admin.username }, process.env.JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, username: admin.username });
});

module.exports = router;
