const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME || 'owner';
  const password = process.env.ADMIN_PASSWORD || 'changeme123';

  const existing = await Admin.findOne({ username });
  if (existing) return;

  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.create({ username, passwordHash });
  console.log(`Seeded admin user "${username}"`);
}

module.exports = seedAdmin;
