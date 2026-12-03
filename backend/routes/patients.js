import express from 'express';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Register a new patient
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, phone, age, gender } = req.body;

    if (!name || !email || !phone || age === undefined || !gender) {
      return res.status(400).json({
        message: 'All patient fields are required.'
      });
    }

    const existingPatient = await Patient.findOne({ email });

    if (existingPatient) {
      return res.status(409).json({
        message: 'A patient with this email already exists.'
      });
    }

    const patient = await Patient.create({
      name,
      email,
      phone,
      age,
      gender
    });

    res.status(201).json({
      message: 'Patient registered successfully',
      patient
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Get all patients
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});
// Search patients by name or email
router.get('/search', protect, authorize('admin'), async (req, res) =>  {
  try {
    const q = req.query.q;

    if (!q) {
      return res.status(400).json({
        message: 'Search query is required.'
      });
    }

    const patients = await Patient.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ]
    });

    res.json(patients);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Delete a patient
// Delete patient only when no appointments exist
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        message: 'Patient not found.'
      });
    }

    const hasAppointments = await Appointment.exists({
      patient: patient._id
    });

    if (hasAppointments) {
      return res.status(409).json({
        message: 'Cannot delete patient because appointment records exist.'
      });
    }

    if (patient.userId) {
      await User.findByIdAndDelete(patient.userId);
    }

    await Patient.findByIdAndDelete(patient._id);

    res.json({
      message: 'Patient and linked login account deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});
export default router;