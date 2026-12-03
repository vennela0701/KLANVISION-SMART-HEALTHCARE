import express from 'express';
import bcrypt from 'bcryptjs';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();


// Add a doctor and create doctor login account
router.post('/', protect, authorize('admin'), async (req, res) => {
  let createdUser = null;

  try {
    const {
      name,
      specialization,
      experience,
      phone,
      email,
      password,
      availableDays,
      availableTime
    } = req.body;

    if (
      !name?.trim() ||
      !specialization?.trim() ||
      experience === undefined ||
      !phone?.trim() ||
      !email?.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'All doctor details and login credentials are required.'
      });
    }

    if (Number(experience) < 0 || !Number.isFinite(Number(experience))) {
      return res.status(400).json({
        message: 'Invalid experience value.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: 'This email already has an account.'
      });
    }

    createdUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role: 'doctor'
    });

    const doctor = await Doctor.create({
      userId: createdUser._id,
      name: name.trim(),
      specialization: specialization.trim(),
      experience: Number(experience),
      phone: phone.trim(),
      email: normalizedEmail,
      availableDays,
      availableTime
    });

    res.status(201).json({
      message: 'Doctor and login account created successfully.',
      doctor: {
        ...doctor.toObject(),
        userId: createdUser._id
      }
    });
  } catch (error) {
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    res.status(500).json({
      message: 'Failed to create doctor account.',
      error: error.message
    });
  }
});

// Get all doctors
router.get('/', async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Search doctors by name or specialization
router.get('/search', async (req, res) => {
  try {
    const q = req.query.q;

    if (!q) {
      return res.status(400).json({
        message: 'Search query is required.'
      });
    }

    const doctors = await Doctor.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { specialization: { $regex: q, $options: 'i' } }
      ]
    });

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a doctor and linked login account
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        message: 'Doctor not found.'
      });
    }

    if (doctor.userId) {
      await User.findByIdAndDelete(doctor.userId);
    }

    await Doctor.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Doctor and linked login account deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;