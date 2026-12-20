// generateHash.js
const bcrypt = require('bcrypt');

async function generateHash(password) {
  const hash = await bcrypt.hash(password, 10);
  console.log('Password:', password);
  console.log('Hash:', hash);
}

// Replace 'password123' with the password you want for your user
generateHash('password123');
