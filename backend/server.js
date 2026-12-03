import appointments from './routes/appointments.js'; 
import doctors from './routes/doctors.js';
import patients from './routes/patients.js';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import auth from './routes/auth.js';
import records from './routes/records.js';


dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', auth);
app.use('/api/records', records);
app.use('/api/doctors',doctors);
app.use('/api/patients',patients);
app.use('/api/appointments',appointments);


const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`API running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Server startup error:', error.message);
    process.exit(1);
  });