import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    specialization: {
      type: String,
      required: true,
      trim: true
    },
    experience: {
      type: Number,
      required: true,
      min: 0
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true
    },
    userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  default: null
},
    availableDays: {
      type: [String],
      default: []
    },
    availableTime: {
      type: String,
      default: '9:00 AM - 5:00 PM'
    }
  },
  { timestamps: true }
);

export default mongoose.model('Doctor', doctorSchema);