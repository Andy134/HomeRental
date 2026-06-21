const bcrypt = require('bcryptjs');
const User = require('./models/user');

async function seedAdmin() {
  try {
    const admin = await User.findOne({ username: 'admin' });
    if (admin) return;
    const hashed = await bcrypt.hash('12345a@', 10);
    const u = new User({ username: 'admin', password: hashed, role: 'admin', name: 'Administrator' });
    await u.save();
    console.log('Seeded admin user: admin / 12345a@');
  } catch (err) {
    console.error('Failed to seed admin', err);
  }
}

module.exports = seedAdmin;
