const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function badRequest(res, message) {
  return res.status(400).json({ message });
}

function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

// Never send the password hash to the client
function toSafeUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/register
async function register(req, res) {
  const { name, email, password } = req.body || {};

  if (typeof name !== 'string' || name.trim() === '') {
    return badRequest(res, 'Name is required');
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return badRequest(res, 'A valid email is required');
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return badRequest(res, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({ message: 'Email already in use' });
  }

  // Role is fixed, so nobody can register as admin
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'resident',
  });

  res.status(201).json({ token: createToken(user), user: toSafeUser(user) });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return badRequest(res, 'A valid email is required');
  }
  if (typeof password !== 'string' || password === '') {
    return badRequest(res, 'Password is required');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  res.json({ token: createToken(user), user: toSafeUser(user) });
}

module.exports = { register, login };