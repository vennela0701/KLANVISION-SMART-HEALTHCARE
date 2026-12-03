import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Patient from '../models/Patient.js';

const r = Router();

// Patient Registration
r.post('/register', async (req, res) => {
  let user;

  try {
    const { name, email, password, phone, age, gender } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      password.length < 8 ||
      typeof phone !== 'string' ||
      !phone.trim() ||
      age === undefined ||
      age === null ||
      age === '' ||
      !gender
    ) {
      return res.status(400).json({
        message: 'All fields are required. Password must be 8+ characters.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();

    const numericAge = Number(age);

    if (!Number.isInteger(numericAge) || numericAge < 1 || numericAge > 120) {
      return res.status(400).json({
        message: 'Age must be a whole number between 1 and 120.'
      });
    }

    if (!['Male', 'Female', 'Other'].includes(gender)) {
      return res.status(400).json({
        message: 'Invalid gender.'
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered.'
      });
    }

    const existingPatient = await Patient.findOne({
      email: normalizedEmail
    });

    if (existingPatient) {
      return res.status(409).json({
        message: 'A patient with this email already exists.'
      });
    }

    user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role: 'patient'
    });

    const patient = await Patient.create({
      userId: user._id,
      name: normalizedName,
      email: normalizedEmail,
      phone: phone.trim(),
      age: numericAge,
      gender
    });

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        name: user.name
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        patientId: patient._id
      }
    });

  } catch (error) {
    // Remove newly created login account if registration fails later
    if (user) {
      await User.findByIdAndDelete(user._id).catch(() => {});
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered.'
      });
    }

    console.error('Registration error:', error.message);

    return res.status(500).json({
      message: 'Registration failed. Please try again.'
    });
  }
});

// Login
r.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;

    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({ email });

    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        name: user.name
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(500).json({
      message: 'Login failed. Please try again.'
    });
  }
});

export default r;