const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const User = require('../models/User.model');
const Bin = require('../models/Bin.model');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @POST /api/auth/register
const register = async (req, res) => {
  console.log('📥 Register hit — body:', req.body); // 👈 step 1

  try {
    const { name, email, password } = req.body;

    // Check body is not empty
    if (!name || !email || !password) {
      console.log('❌ Missing fields');
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    console.log('🔍 Checking if user exists...');
    const existing = await User.findOne({ email });
    if (existing) {
      console.log('❌ Email already exists');
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    console.log('✅ Checking if first user...');
    const adminCode = process.env.ADMIN_SECRET_CODE;
    const providedCode = req.body.adminCode || '';
    const role = (providedCode && providedCode === adminCode) ? 'admin' : 'user';

    console.log(`✅ Assigning role: ${role}`);
    const user = await User.create({ name, email, password, role });
    console.log('✅ User created:', user._id);

    console.log('✅ Creating default bin...');
    await Bin.create({ owner: user._id, name: `${name}'s Nova Bin` });
    console.log('✅ Bin created');

    console.log('✅ Generating token...');
    const token = generateToken(user._id);
    console.log('✅ Token generated');

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, role: user.role }
    });

  } catch (err) {
    console.error('🔴 REGISTER CRASH:', err.name);
    console.error('🔴 MESSAGE:', err.message);
    console.error('🔴 STACK:', err.stack);
    res.status(500).json({ success: false, message: err.message });
  }
};

const login = async (req, res) => {
  console.log('📥 Login hit — body:', req.body); // 👈 step 1

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('❌ Missing fields');
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    console.log('🔍 Finding user...');
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({ success: false, message: 'No account found with this email.' });
    }
    console.log('✅ User found:', user.email);

    console.log('🔍 Comparing password...');
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log('❌ Password wrong');
      return res.status(401).json({ success: false, message: 'Incorrect password.' });
    }
    console.log('✅ Password matched');

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, role: user.role }
    });

  } catch (err) {
    console.error('🔴 LOGIN CRASH:', err.name);
    console.error('🔴 MESSAGE:', err.message);
    console.error('🔴 STACK:', err.stack);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// @POST /api/auth/google
const googleLogin = async (req, res) => {
  console.log('📥 Google login hit');
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Google token is required.' });
    }

    // Verify token with Google
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const { name, email, picture, sub: googleId } = payload;

    console.log('✅ Google user verified:', email);

    // Check if user already exists
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user from Google data
      console.log('✅ Creating new Google user...');
      user = await User.create({
        name,
        email,
        password: `google_${googleId}_${Date.now()}`, // random password they'll never use
        avatar: '🌿',
        role: 'user'
      });

      // Create default bin
      await Bin.create({ owner: user._id, name: `${name}'s Nova Bin` });
      console.log('✅ Google user and bin created');
    } else {
      console.log('✅ Existing user found, logging in');
    }

    const jwtToken = generateToken(user._id);

    res.json({
      success: true,
      token: jwtToken,
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar }
    });

  } catch (err) {
    console.error('🔴 GOOGLE LOGIN ERROR:', err.message);
    res.status(401).json({ success: false, message: 'Google authentication failed.' });
  }
};

module.exports = { register, login, getMe, googleLogin };