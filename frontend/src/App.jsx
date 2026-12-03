import { useEffect, useState } from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kv_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('kv_user') || 'null')
  );

  const [records, setRecords] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);

  const [msg, setMsg] = useState('');
  const [q, setQ] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [appointmentFilter, setAppointmentFilter] = useState("All");
  const [appointmentView, setAppointmentView] = useState("All");
 

const [appointmentForm, setAppointmentForm] = useState({
  patient: "",
  doctor: "",
  appointmentDate: "",
  appointmentTime: "",
  reason: ""
});

  const [auth, setAuth] = useState({
    name: '',
    email: '',
    password: '',
    role: 'patient',
    phone:'',
    age:'',
    gender:''

  });

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: ''
  });

  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialization: '',
    experience: '',
    phone: '',
    email: '',
    password:'',
    availableDays: '',
    availableTime: '9:00 AM - 5:00 PM'
  });
  const [patientForm, setPatientForm] = useState({
  name: '',
  email: '',
  phone: '',
  age: '',
  gender: ''
});
const totalDoctors = doctors.length;
const totalPatients = patients.length;
const totalAppointments = appointments.length;

const scheduledAppointments = appointments.filter(
  (appointment) => appointment.status === "Scheduled"
).length;

const filteredByDate = appointments.filter((appointment) => {
  const appointmentDate = new Date(appointment.appointmentDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (appointmentView === "Upcoming") {
    return appointmentDate >= today;
  }

  if (appointmentView === "Past") {
    return appointmentDate < today;
  }

  return true;
});
const visibleAppointments = filteredByDate.filter((appointment) =>
  appointmentFilter === "All"
    ? true
    : appointment.status === appointmentFilter
);

  // Load records
  async function load() {
    try {
      const response = await api.get('/records', { params: { q } });
      setRecords(response.data);
    } catch (error) {
      setMsg(
        error.response?.data?.message ||
          'Cannot reach API. Start backend and MongoDB.'
      );
    }
  }

  // Load doctors
  async function loadDoctors() {
    try {
      const response = await api.get('/doctors');
      setDoctors(response.data);
    } catch (error) {
      console.error('Failed to load doctors:', error);
    }
  }
  // Load patients
async function loadPatients() {
  try {
    const response = await api.get('/patients');
    setPatients(response.data);
  } catch (error) {
    console.error('Failed to load patients:', error);
  }
}
async function loadAppointments() {
  try {
    if (!user) {
      setAppointments([]);
      return;
    }

    let endpoint = '/appointments';

    if (user.role === 'patient') {
      endpoint = '/appointments/my';
    }

    if (!['admin', 'doctor', 'patient'].includes(user.role)) {
      setAppointments([]);
      return;
    }

    const response = await api.get(endpoint);
    setAppointments(response.data);
  } catch (error) {
    console.error('Failed to load appointments:', error);
    setAppointments([]);
  }
}

 useEffect(() => {
  if (user?.role === 'admin') {
    load();
  } else {
    setRecords([]);
  }
}, [q, user]);

 useEffect(() => {
  loadDoctors();

  if (user?.role === 'admin') {
    loadPatients();
    loadAppointments();
  } else if (user?.role === 'doctor' || user?.role === 'patient') {
    loadAppointments();
  } else {
    setPatients([]);
    setAppointments([]);
  }
}, [user]);

  // Login / Register
  async function account(path, e) {
    e.preventDefault();

    try {
      const payload =
  path === 'register'
    ? auth
    : { email: auth.email, password: auth.password };

const response = await api.post('/auth/' + path, payload);

      localStorage.setItem('kv_token', response.data.token);
      localStorage.setItem('kv_user', JSON.stringify(response.data.user));

      setUser(response.data.user);
      setMsg('You are signed in.');
    } catch (error) {
      setMsg(error.response?.data?.message || 'Account action failed');
    }
  }

  // Create record
  async function create(e) {
    e.preventDefault();

    try {
      await api.post('/records', form);

      setForm({
        title: '',
        description: '',
        category: ''
      });

      setMsg('Saved successfully');
      load();
    } catch (error) {
      setMsg(error.response?.data?.message || 'Could not save. Please sign in.');
    }
  }

  // Update record status
  async function status(id, newStatus) {
    try {
      await api.patch('/records/' + id, { status: newStatus });
      load();
    } catch (error) {
      setMsg(error.response?.data?.message || 'Update failed');
    }
  }

  // Delete record
  async function del(id) {
    if (!confirm('Delete this item?')) return;

    try {
      await api.delete('/records/' + id);
      setMsg('Record deleted successfully');
      load();
    } catch (error) {
      setMsg(error.response?.data?.message || 'Delete failed');
    }
  }

  // Add doctor
  async function addDoctor(e) {
  e.preventDefault();

  try {
    const payload = {
      ...doctorForm,
      experience: Number(doctorForm.experience),
      availableDays: doctorForm.availableDays
        .split(',')
        .map((day) => day.trim())
        .filter(Boolean)
    };

    await api.post('/doctors', payload);

    setDoctorForm({
      name: '',
      specialization: '',
      experience: '',
      phone: '',
      email: '',
      password: '',
      availableDays: '',
      availableTime: '9:00 AM - 5:00 PM'
    });

    setMsg('Doctor and login account created successfully!');
    loadDoctors();
  } catch (error) {
    setMsg(
      error.response?.data?.message || 'Failed to add doctor'
    );
  }
}
  // Register patient
async function addPatient(e) {
  e.preventDefault();

  try {
    const payload = {
      ...patientForm,
      age: Number(patientForm.age)
    };

    await api.post('/patients', payload);

    setPatientForm({
      name: '',
      email: '',
      phone: '',
      age: '',
      gender: ''
    });

    setMsg('Patient registered successfully!');
    loadPatients();
  } catch (error) {
    setMsg(error.response?.data?.message || 'Patient registration failed');
  }
}
async function bookAppointment(e) {
  e.preventDefault();

  try {
    await api.post('/appointments', appointmentForm);

    setAppointmentForm({
      patient: "",
      doctor: "",
      appointmentDate: "",
      appointmentTime: "",
      reason: ""
    });

    setMsg("Appointment booked successfully!");
    loadAppointments();
  } catch (error) {
    setMsg(error.response?.data?.message || "Appointment booking failed");
  }
}
async function updateAppointmentStatus(id, status) {
  try {
    await api.patch(`/appointments/${id}/status`, { status });
    setMsg(`Appointment updated to ${status}`);
    loadAppointments();
  } catch (error) {
    setMsg(error.response?.data?.message || 'Status update failed');
  }
}
async function cancelAppointment(id) {
  try {
    if (user?.role === 'patient') {
      await api.patch(`/appointments/${id}/cancel`);
    } else {
      await api.patch(`/appointments/${id}/status`, {
        status: 'Cancelled'
      });
    }

    setMsg('Appointment cancelled successfully!');
    loadAppointments();
  } catch (error) {
    setMsg(error.response?.data?.message || 'Cancellation failed');
  }
}

  // Delete doctor
  async function deleteDoctor(id) {
    if (!confirm('Are you sure you want to delete this doctor?')) return;

    try {
      await api.delete('/doctors/' + id);
      setMsg('Doctor deleted successfully');
      loadDoctors();
    } catch (error) {
      setMsg(error.response?.data?.message || 'Failed to delete doctor');
    }
  }

  function logout() {
    localStorage.removeItem('kv_token');
    localStorage.removeItem('kv_user');
    setUser(null);
    setMsg('Logged out successfully');
  }

  // Doctor search (frontend filtering)
  const filteredDoctors = doctors.filter((doctor) => {
    const search = doctorSearch.toLowerCase();

    return (
      doctor.name?.toLowerCase().includes(search) ||
      doctor.specialization?.toLowerCase().includes(search)
    );
  });

  return (
    <main>
      <header>
        <p className="tag">MERN PROJECT</p>

        <h1>Smart Healthcare Appointment & Management System</h1>

        <p>
          Patient registration, doctor management, doctor search,
          appointment booking and appointment management.
        </p>

        {user && (
          <p>
            Signed in: <b>{user.name}</b> ({user.role})
            <button className="alt" onClick={logout}>
              Logout
            </button>
          </p>
        )}
      </header>

      {msg && <div className="notice">{msg}</div>}
      {/* Dashboard */}
{user && (
  <section className="dashboard">
    <h2>📊 Dashboard Overview</h2>

    <div className="grid">
      <article>
        <h3>👨‍⚕️ Total Doctors</h3>
        <h2>{totalDoctors}</h2>
      </article>

      <article>
        <h3>👤 Total Patients</h3>
        <h2>{totalPatients}</h2>
      </article>

      <article>
        <h3>📅 Total Appointments</h3>
        <h2>{totalAppointments}</h2>
      </article>

      <article>
        <h3>🟢 Scheduled Appointments</h3>
        <h2>{scheduledAppointments}</h2>
      </article>
    </div>
  </section>
)}

      {/* Authentication */}
      {!user && (
        <section>
          <h2>Create account or sign in</h2>

          <form onSubmit={(e) => account('register', e)}>
            <input
              placeholder="Full name"
              required
              value={auth.name}
              onChange={(e) =>
                setAuth({ ...auth, name: e.target.value })
              }
            />

            <input
              placeholder="Email"
              type="email"
              required
              value={auth.email}
              onChange={(e) =>
                setAuth({ ...auth, email: e.target.value })
              }
            />

            <input
              placeholder="Password (8+ characters)"
              type="password"
              minLength="8"
              required
              value={auth.password}
              onChange={(e) =>
                setAuth({ ...auth, password: e.target.value })
              }
            />
            <input
  placeholder="Phone number"
  type="tel"
  required
  value={auth.phone}
  onChange={(e) =>
    setAuth({ ...auth, phone: e.target.value })
  }
/>
<input
  placeholder="Age"
  type="number"
  min="1"
  max="120"
  required
  value={auth.age}
  onChange={(e) =>
    setAuth({ ...auth, age: e.target.value })
  }
/>
<select
  required
  value={auth.gender}
  onChange={(e) =>
    setAuth({ ...auth, gender: e.target.value })
  }
>
  <option value="">Select Gender</option>
  <option value="Male">Male</option>
  <option value="Female">Female</option>
  <option value="Other">Other</option>
</select>

            <button type="submit">Register</button>

            <button
              type="button"
              className="alt"
              onClick={(e) => account('login', e)}
            >
              Login with these credentials
            </button>
          </form>
        </section>
      )}

      {/* Existing records */}
      {user?.role === 'admin'&& (
        <section>
          <h2>Add new record</h2>

          <form onSubmit={create}>
            <input
              placeholder="Title / Name"
              required
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
            />

            <input
              placeholder="Category / Skills / Specialization"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            />

            <textarea
              placeholder="Description / Details"
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <button type="submit">Save record</button>
          </form>
        </section>
      )}

      {/* Doctor Management */}
      <section>
        <h2>🩺 Doctor Management</h2>

        {user?.role === 'admin' &&(
          <>
            <h3>Add New Doctor</h3>

            <form onSubmit={addDoctor}>
              <input
                placeholder="Doctor full name"
                required
                value={doctorForm.name}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, name: e.target.value })
                }
              />

              <input
                placeholder="Specialization (e.g. Cardiologist)"
                required
                value={doctorForm.specialization}
                onChange={(e) =>
                  setDoctorForm({
                    ...doctorForm,
                    specialization: e.target.value
                  })
                }
              />

              <input
                placeholder="Experience in years"
                type="number"
                min="0"
                required
                value={doctorForm.experience}
                onChange={(e) =>
                  setDoctorForm({
                    ...doctorForm,
                    experience: e.target.value
                  })
                }
              />

              <input
                placeholder="Phone number"
                required
                value={doctorForm.phone}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, phone: e.target.value })
                }
              />

              <input
                placeholder="Email address"
                type="email"
                value={doctorForm.email}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, email: e.target.value })
                }
              />
              <input
  placeholder="Doctor login password (8+ characters)"
  type="password"
  minLength="8"
  required
  value={doctorForm.password}
  onChange={(e) =>
    setDoctorForm({
      ...doctorForm,
      password: e.target.value
    })
  }
/>

              <input
                placeholder="Available days (e.g. Monday, Tuesday, Friday)"
                value={doctorForm.availableDays}
                onChange={(e) =>
                  setDoctorForm({
                    ...doctorForm,
                    availableDays: e.target.value
                  })
                }
              />

              <input
                placeholder="Available time (e.g. 9 AM - 5 PM)"
                value={doctorForm.availableTime}
                onChange={(e) =>
                  setDoctorForm({
                    ...doctorForm,
                    availableTime: e.target.value
                  })
                }
              />

              <button type="submit">Add Doctor</button>
            </form>
          </>
        )}

        <h3>Doctor List</h3>

        <input
          placeholder="Search doctors by name or specialization"
          value={doctorSearch}
          onChange={(e) => setDoctorSearch(e.target.value)}
        />

        <div className="grid">
          {filteredDoctors.map((doctor) => (
            <article key={doctor._id}>
              <h3>{doctor.name}</h3>

              <p>
                <b>Specialization:</b> {doctor.specialization}
              </p>

              <p>
                <b>Experience:</b> {doctor.experience} years
              </p>

              <p>
                <b>Phone:</b> {doctor.phone}
              </p>

              {doctor.email && (
                <p>
                  <b>Email:</b> {doctor.email}
                </p>
              )}

              <p>
                <b>Available days:</b>{' '}
                {doctor.availableDays?.length
                  ? doctor.availableDays.join(', ')
                  : 'Not specified'}
              </p>

              <p>
                <b>Available time:</b> {doctor.availableTime}
              </p>

              {user?.role === 'admin' && (
  <button
    className="danger"
    onClick={() => deleteDoctor(doctor._id)}
  >
    Delete Doctor
  </button>
)}
            </article>
          ))}

          {filteredDoctors.length === 0 && (
            <p>No doctors found.</p>
          )}
        </div>
      </section>
      {/* Patient Management */}
      {user?.role==='admin'&&(
<section>
  <h2>👤 Patient Management</h2>

  {user && (
    <>
      <h3>Patient Registration</h3>

      <form onSubmit={addPatient}>
        <input
          placeholder="Patient full name"
          required
          value={patientForm.name}
          onChange={(e) =>
            setPatientForm({ ...patientForm, name: e.target.value })
          }
        />

        <input
          type="email"
          placeholder="Email address"
          required
          value={patientForm.email}
          onChange={(e) =>
            setPatientForm({ ...patientForm, email: e.target.value })
          }
        />

        <input
          placeholder="Phone number"
          required
          value={patientForm.phone}
          onChange={(e) =>
            setPatientForm({ ...patientForm, phone: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Age"
          min="1"
          max="120"
          required
          value={patientForm.age}
          onChange={(e) =>
            setPatientForm({ ...patientForm, age: e.target.value })
          }
        />

        <select
          required
          value={patientForm.gender}
          onChange={(e) =>
            setPatientForm({ ...patientForm, gender: e.target.value })
          }
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <button type="submit">Register Patient</button>
      </form>
    </>
  )}

  <h3>Registered Patients</h3>

  <input
    placeholder="Search patients by name or email"
    value={patientSearch}
    onChange={(e) => setPatientSearch(e.target.value)}
  />

  <div className="grid">
    {user &&
      patients
        .filter((patient) => {
          const search = patientSearch.toLowerCase();
          return (
            patient.name?.toLowerCase().includes(search) ||
            patient.email?.toLowerCase().includes(search)
          );
        })
        .map((patient) => (
          <article key={patient._id}>
            <h3>{patient.name}</h3>
            <p><b>Email:</b> {patient.email}</p>
            <p><b>Phone:</b> {patient.phone}</p>
            <p><b>Age:</b> {patient.age}</p>
            <p><b>Gender:</b> {patient.gender}</p>
          </article>
        ))}

    {user && patients.length === 0 && (
      <p>No patients registered yet.</p>
    )}

    {!user && (
      <p>Please log in to access patient management.</p>
    )}
  </div>
</section>
)}
{/* Appointment Booking */}
<section>
  <h2>📅 Appointment Booking</h2>

  {user?.role === 'patient' && (
    <>
      <h3>Book a New Appointment</h3>

      <form onSubmit={bookAppointment}>
  <select
    required
    value={appointmentForm.doctor}
    onChange={(e) =>
      setAppointmentForm({
        ...appointmentForm,
        doctor: e.target.value
      })
    }
  >
    <option value="">Select Doctor</option>
    {doctors.map((doctor) => (
      <option key={doctor._id} value={doctor._id}>
        {doctor.name} — {doctor.specialization}
      </option>
    ))}
  </select>

  <input
    type="date"
    required
    value={appointmentForm.appointmentDate}
    min={new Date().toISOString().split('T')[0]}
    onChange={(e) =>
      setAppointmentForm({
        ...appointmentForm,
        appointmentDate: e.target.value
      })
    }
  />

  <input
    type="time"
    required
    value={appointmentForm.appointmentTime}
    onChange={(e) =>
      setAppointmentForm({
        ...appointmentForm,
        appointmentTime: e.target.value
      })
    }
  />

  <input
    placeholder="Reason for appointment"
    required
    value={appointmentForm.reason}
    onChange={(e) =>
      setAppointmentForm({
        ...appointmentForm,
        reason: e.target.value
      })
    }
  />

  <button type="submit">Book Appointment</button>
</form>
    </>
  )}
</section>
{/* Appointments List */}
<section>
  <h2>📋 All Appointments</h2>

  {user && (
    <>
    <label>View: </label>

<select
  value={appointmentView}
  onChange={(e) => setAppointmentView(e.target.value)}
>
  <option value="All">All Dates</option>
  <option value="Upcoming">Upcoming Appointments</option>
  <option value="Past">Past Appointments</option>
</select>
      <label>Filter appointments: </label>

      <select
        value={appointmentFilter}
        onChange={(e) => setAppointmentFilter(e.target.value)}
      >
        <option value="All">All Appointments</option>
        <option value="Scheduled">Scheduled</option>
        <option value="Completed">Completed</option>
        <option value="Cancelled">Cancelled</option>
        <option value="Rescheduled">Rescheduled</option>
      </select>

      <div className="grid">
        {visibleAppointments.map((appointment) => (
            <article key={appointment._id}>
              <h3>{appointment.patient?.name}</h3>

              <p>
                <b>Doctor:</b> {appointment.doctor?.name}
              </p>

              <p>
                <b>Specialization:</b>{" "}
                {appointment.doctor?.specialization}
              </p>

              <p>
                <b>Date:</b> {appointment.appointmentDate}
              </p>

              <p>
                <b>Time:</b> {appointment.appointmentTime}
              </p>

              <p>
                <b>Reason:</b> {appointment.reason}
              </p>

              <p>
                <b>Status:</b> {appointment.status}
              </p>

              {(user?.role === 'admin' || user?.role === 'doctor') && (
  <select
    value={appointment.status}
    onChange={(e) =>
      updateAppointmentStatus(
        appointment._id,
        e.target.value
      )
    }
  >
    <option value="Scheduled">Scheduled</option>
    <option value="Completed">Completed</option>
    <option value="Cancelled">Cancelled</option>
    <option value="Rescheduled">Rescheduled</option>
  </select>
)}

{user?.role === 'patient' && appointment.status === 'Scheduled' && (
  <button
    type="button"
    onClick={() => cancelAppointment(appointment._id)}
  >
    Cancel Appointment
  </button>
)}
            </article>
          ))}

        {visibleAppointments.length === 0 && (
          <p>No appointments booked yet.</p>
        )}
      </div>
    </>
  )}
</section>

      {/* Browse records */}
      {user?.role==='admin'&&(
      <section>
        <div className="row">
          <h2>Browse records</h2>

          <input
            placeholder="Search by title, details or category"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="grid">
          {records.map((record) => (
            <article key={record._id}>
              <small>
                {record.category} · {record.status}
              </small>

              <h3>{record.title}</h3>

              <p>{record.description}</p>

              <small>
                Posted by {record.owner?.name || 'Member'}
              </small>

              {user && (
                <div className="row">
                  <select
                    value={record.status}
                    onChange={(e) => status(record._id, e.target.value)}
                  >
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>

                  <button
                    className="danger"
                    onClick={() => del(record._id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}

          {records.length === 0 && (
            <p>No records found. Create one after signing in.</p>
          )}
        </div>
      </section>
      )}
    </main>
  );
}