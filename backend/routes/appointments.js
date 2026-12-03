import express from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Convert 12-hour or 24-hour time into minutes after midnight
const parseTime = (time) => {
  if (typeof time !== 'string') return NaN;

  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);

  if (!match) return NaN;

  let hour = Number(match[1]);
  const minutes = Number(match[2]);
  const modifier = match[3]?.toUpperCase();

  if (minutes > 59) return NaN;

  if (modifier) {
    if (hour < 1 || hour > 12) return NaN;
    if (modifier === 'AM') hour = hour === 12 ? 0 : hour;
    if (modifier === 'PM') hour = hour === 12 ? 12 : hour + 12;
  } else if (hour > 23) {
    return NaN;
  }

  return hour * 60 + minutes;
};

// Store every appointment time in HH:mm format
const formatTime = (minutes) => {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
};

// Book an appointment
router.post('/', protect, authorize('patient'), async (req, res) => {
  try {
    const { doctor, appointmentDate, appointmentTime, reason } = req.body;

    if (
      typeof doctor !== 'string' ||
      !doctor.trim() ||
      typeof appointmentDate !== 'string' ||
      typeof appointmentTime !== 'string' ||
      typeof reason !== 'string' ||
      !reason.trim()
    ) {
      return res.status(400).json({
        message: 'Please fill all required fields.'
      });
    }

    if (reason.trim().length > 200) {
      return res.status(400).json({
        message: 'Appointment reason cannot exceed 200 characters.'
      });
    }

    const patientInfo = await Patient.findOne({
      userId: req.user.id
    });

    if (!patientInfo) {
      return res.status(404).json({
        message: 'Patient profile not found for this account.'
      });
    }

    const doctorInfo = await Doctor.findById(doctor);

    if (!doctorInfo) {
      return res.status(404).json({
        message: 'Doctor not found.'
      });
    }

    // Validate date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return res.status(400).json({
        message: 'Invalid appointment date format. Use YYYY-MM-DD.'
      });
    }

    const [year, month, day] = appointmentDate.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day);

    if (
      selectedDate.getFullYear() !== year ||
      selectedDate.getMonth() !== month - 1 ||
      selectedDate.getDate() !== day
    ) {
      return res.status(400).json({
        message: 'Invalid appointment date.'
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({
        message: 'Cannot book an appointment for a past date.'
      });
    }

    // Check doctor's available day
    const daysOfWeek = [
      'Sunday', 'Monday', 'Tuesday', 'Wednesday',
      'Thursday', 'Friday', 'Saturday'
    ];

    const selectedDay = daysOfWeek[selectedDate.getDay()];

    const isAvailableDay = Array.isArray(doctorInfo.availableDays) &&
      doctorInfo.availableDays.some(
        (day) => day.trim().toLowerCase() === selectedDay.toLowerCase()
      );

    if (!isAvailableDay) {
      return res.status(400).json({
        message: `Doctor is not available on ${selectedDay}.`
      });
    }

    // Validate booking time and doctor's available time
    const [startTime, endTime] = String(
      doctorInfo.availableTime || ''
    ).split('-');

    const bookingMinutes = parseTime(appointmentTime);
    const startMinutes = parseTime(startTime);
    const endMinutes = parseTime(endTime);

    if (
      Number.isNaN(bookingMinutes) ||
      Number.isNaN(startMinutes) ||
      Number.isNaN(endMinutes) ||
      startMinutes >= endMinutes
    ) {
      return res.status(400).json({
        message: 'Invalid appointment time or doctor availability format.'
      });
    }

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    if (
      selectedDate.toDateString() === now.toDateString() &&
      bookingMinutes <= currentMinutes
    ) {
      return res.status(400).json({
        message: 'Cannot book an appointment for a past time.'
      });
    }

    if (
      bookingMinutes < startMinutes ||
      bookingMinutes >= endMinutes
    ) {
      return res.status(400).json({
        message: `Doctor is available only between ${doctorInfo.availableTime}.`
      });
    }

    const normalizedTime = formatTime(bookingMinutes);

    // Quick duplicate check; unique index provides final protection
    const existingAppointment = await Appointment.findOne({
      doctor,
      appointmentDate,
      appointmentTime: normalizedTime,
      activeSlot: true
    });

    if (existingAppointment) {
      return res.status(409).json({
        message: 'This appointment slot is already booked.'
      });
    }

    const appointment = await Appointment.create({
      patient: patientInfo._id,
      doctor,
      appointmentDate,
      appointmentTime: normalizedTime,
      reason: reason.trim(),
      activeSlot: true
    });

    return res.status(201).json({
      message: 'Appointment booked successfully.',
      appointment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This appointment slot is already booked.'
      });
    }

    console.error('Appointment booking error:', error.message);

    return res.status(500).json({
      message: 'Unable to book appointment. Please try again.'
    });
  }
});

// Patient cancels their own appointment
router.patch('/:id/cancel', protect, authorize('patient'), async (req, res) => {
  try {
    const patientInfo = await Patient.findOne({
      userId: req.user.id
    });

    if (!patientInfo) {
      return res.status(404).json({
        message: 'Patient profile not found.'
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: patientInfo._id
    });

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found.'
      });
    }

    if (appointment.status !== 'Scheduled') {
      return res.status(400).json({
        message: 'Only scheduled appointments can be cancelled.'
      });
    }

    appointment.status = 'Cancelled';
    appointment.activeSlot = false;
    await appointment.save();

    return res.json({
      message: 'Appointment cancelled successfully.',
      appointment
    });

  } catch (error) {
    console.error('Appointment cancellation error:', error.message);

    return res.status(500).json({
      message: 'Unable to cancel appointment.'
    });
  }
});

// Get appointments for logged-in patient
router.get('/my', protect, authorize('patient'), async (req, res) => {
  try {
    const patientInfo = await Patient.findOne({
      userId: req.user.id
    });

    if (!patientInfo) {
      return res.status(404).json({
        message: 'Patient profile not found for this account.'
      });
    }

    const appointments = await Appointment.find({
      patient: patientInfo._id
    })
      .populate('doctor', 'name specialization availableDays availableTime')
      .sort({ appointmentDate: 1, appointmentTime: 1 });

    return res.json(appointments);

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to load appointments.'
    });
  }
});

// Admin sees all appointments; doctor sees only their own
router.get('/', protect, authorize('admin', 'doctor'), async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'doctor') {
      const doctorInfo = await Doctor.findOne({
        userId: req.user.id
      });

      if (!doctorInfo) {
        return res.status(404).json({
          message: 'Doctor profile not linked to this account.'
        });
      }

      filter.doctor = doctorInfo._id;
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization')
      .sort({ appointmentDate: 1, appointmentTime: 1 });

    return res.json(appointments);

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to load appointments.'
    });
  }
});

// Admin or assigned doctor updates appointment status
router.patch('/:id/status', protect, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'Scheduled',
      'Completed',
      'Cancelled',
      'Rescheduled'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid appointment status.'
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found.'
      });
    }

    if (req.user.role === 'doctor') {
      const doctorInfo = await Doctor.findOne({
        userId: req.user.id
      });

      if (!doctorInfo) {
        return res.status(404).json({
          message: 'Doctor profile not linked to this account.'
        });
      }

      if (appointment.doctor.toString() !== doctorInfo._id.toString()) {
        return res.status(403).json({
          message: 'You can only update your own appointments.'
        });
      }
    }

    appointment.status = status;
    appointment.activeSlot = status !== 'Cancelled';

    await appointment.save();

    return res.json({
      message: 'Appointment status updated successfully.',
      appointment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This appointment slot is already booked.'
      });
    }

    return res.status(500).json({
      message: 'Unable to update appointment status.'
    });
  }
});

// Admin-only appointment deletion
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found.'
      });
    }

    return res.json({
      message: 'Appointment deleted successfully.'
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to delete appointment.'
    });
  }
});

export default router;