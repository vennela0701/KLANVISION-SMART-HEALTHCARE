🏥 KLANVISION – Smart Healthcare Appointment & Management System

A full-stack MERN application designed to simplify healthcare appointment management by connecting patients, doctors, and administrators through a centralized platform.

The system allows patients to register, search for doctors, book appointments, and manage their appointment history. Doctors can manage their appointments, while administrators can manage doctors and oversee the platform.

🌐 Live Demo: https://klanvision-smart-healthcare.vercel.app/

💻 GitHub Repository: https://github.com/vennela0701/KLANVISION-SMART-HEALTHCARE

---

📌 Table of Contents

- Project Overview
- Objectives
- Key Features
- User Roles
- Technology Stack
- System Architecture
- Project Structure
- Installation and Setup
- Environment Variables
- Application Workflow
- Appointment Management
- Security and Validation
- Deployment
- Future Enhancements
- Author

---

📖 Project Overview

The Smart Healthcare Appointment & Management System is a web-based healthcare application developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

The main purpose of this project is to make healthcare appointment management easier, faster, and more organized.

Patients can create accounts, log in securely, search for doctors based on their specialization, and book appointments according to doctor availability.

Doctors can view and manage their appointments, while administrators can manage doctor information and oversee the healthcare management system.

The application provides a centralized platform that reduces manual appointment scheduling and improves the overall appointment management process.

🎯 Objectives

- Develop a centralized healthcare appointment management platform.
- Simplify patient registration and authentication.
- Allow patients to search for doctors by name and specialization.
- Enable patients to book and manage appointments online.
- Help doctors manage their appointment schedules.
- Provide administrators with management capabilities.
- Prevent duplicate appointment bookings.
- Maintain appointment history and status information.

---

✨ Key Features

1. Patient Registration and Authentication

- Patient registration with personal information.
- Secure login and authentication.
- JWT-based authentication.
- User information management.
- Role-based access for different users.

2. Doctor Management

- Add and manage doctor information.
- Store doctor name and specialization.
- Maintain experience and contact details.
- Manage doctor availability.
- Display available doctors.

3. Search Doctors

- Search doctors by name.
- Search doctors by specialization.
- Find suitable doctors based on their medical expertise.

4. Appointment Booking

- Patients can book appointments with available doctors.
- Select appointment dates.
- Validate appointment details.
- Check doctor availability.
- Prevent duplicate bookings for the same doctor and time slot.
- Prevent booking appointments for past dates.

5. Appointment Management

- View all appointments.
- View upcoming appointments.
- View previous appointments.
- Manage appointment details.
- Cancel existing appointments.

6. Appointment Status Management

The application supports the following appointment statuses:

Status| Description
Scheduled| Appointment has been booked.
Completed| Appointment has been completed.
Cancelled| Appointment has been cancelled.
Rescheduled| Appointment has been rescheduled.

7. Role-Based Management

The system supports three user roles:

- Admin: Manages doctors and oversees the application.
- Doctor: Views and manages assigned appointments.
- Patient: Searches for doctors and books appointments.

8. Input Validation

- Validate required fields.
- Validate appointment dates.
- Check doctor availability.
- Prevent duplicate appointment bookings.
- Handle invalid user inputs.
- Provide appropriate error messages.

9. Appointment History

- Maintain appointment records.
- Display completed appointments.
- Display cancelled appointments.
- Track appointment status changes.

---

👥 User Roles

Role| Responsibilities
Admin| Doctor management and overall system management
Doctor| View and manage appointments
Patient| Register, search doctors, book and cancel appointments

---

🛠️ Technology Stack

Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Hooks (useState, useEffect)

Backend

- Node.js
- Express.js
- REST API
- JSON Web Token (JWT)
- bcrypt (password hashing, where configured)

Database

- MongoDB
- Mongoose

Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman
- npm

Deployment

- Vercel – Frontend deployment
- Backend deployment configured separately according to the project environment.

---

🏗️ System Architecture

The application follows a three-layer architecture.

             USER
               |
               |
       REACT FRONTEND
               |
               |
          AXIOS API
               |
               |
       NODE.JS + EXPRESS
               |
               |
        REST API ROUTES
               |
               |
        BUSINESS LOGIC
               |
               |
          MONGODB
               |
               |
       DATA MANAGEMENT

Architecture Explanation

1. Frontend Layer: React provides the user interface and handles user interactions.
2. Backend Layer: Node.js and Express.js process requests and implement application logic.
3. Database Layer: MongoDB stores patient, doctor, user, and appointment information.

---

📁 Project Structure

The project is organized into separate frontend and backend directories.

KLANVISION-SMART-HEALTHCARE/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── config/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md

Note: The folder structure above is a documentation example. Adjust it to match the actual folders in your repository.

---

⚙️ Installation and Setup

Follow these steps to run the project locally.

Prerequisites

Install the following software:

- Node.js
- npm
- MongoDB or MongoDB Atlas account
- Visual Studio Code
- Git

Step 1: Clone the Repository

git clone https://github.com/vennela0701/KLANVISION-SMART-HEALTHCARE.git

Step 2: Navigate to the Project

cd KLANVISION-SMART-HEALTHCARE

Step 3: Install Backend Dependencies

cd backend
npm install

Step 4: Configure Backend Environment Variables

Create a ".env" file inside the backend directory.

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret

Replace the example values with your actual configuration.

Step 5: Start Backend Server

npm start

If your project uses a development script:

npm run dev

Step 6: Install Frontend Dependencies

Open another terminal.

cd frontend
npm install

Step 7: Configure Frontend Environment Variables

Create a ".env" file inside the frontend directory.

VITE_API_URL=http://localhost:5000/api

Use the correct API URL configured in your backend.

Step 8: Start Frontend

npm run dev

Open the local URL displayed by Vite in your browser.

---

🔐 Security and Validation

The application uses authentication and validation mechanisms to protect user access and maintain reliable appointment records.

- JWT-based authentication.
- Password hashing where configured.
- Role-based authorization.
- Protected API routes.
- Required-field validation.
- Appointment date validation.
- Duplicate booking prevention.
- Doctor availability verification.

Important: Keep MongoDB credentials and JWT secrets in environment variables. Never upload ".env" files or private credentials to GitHub.

---

🔄 Application Workflow

        START
          |
          v
     USER VISITS
      APPLICATION
          |
          v
    REGISTER / LOGIN
          |
          v
    IDENTIFY USER ROLE
          |
     +----+-----+
     |    |     |
     v    v     v
   ADMIN DOCTOR PATIENT
     |    |     |
     v    v     v
  MANAGE VIEW  SEARCH
  DOCTORS APPOINTMENTS
               |
               v
         SELECT DOCTOR
               |
               v
       BOOK APPOINTMENT
               |
               v
       VALIDATE DETAILS
               |
               v
       SAVE APPOINTMENT
               |
               v
        VIEW APPOINTMENT
               |
               v
              END

---

📅 Appointment Management

Appointments are maintained using MongoDB and Mongoose.

The appointment management functionality includes:

- Patient information.
- Doctor information.
- Appointment date.
- Appointment status.
- Appointment history.

The system checks doctor availability and validates appointment dates before creating a booking.

It also prevents duplicate bookings for the same doctor and time slot.

---

🚀 Live Deployment

The application is deployed and accessible online.

Live Application:

https://klanvision-smart-healthcare.vercel.app/

GitHub Source Code:

https://github.com/vennela0701/KLANVISION-SMART-HEALTHCARE

---

🔮 Future Enhancements

The following features can be considered for future development:

- Online payment integration.
- Email and SMS appointment notifications.
- Video consultation functionality.
- Digital prescription management.
- Medical report uploads.
- Advanced doctor availability calendar.
- Appointment reminder notifications.
- Enhanced analytics and reporting.

---

🎓 Project Information

Project Name: Smart Healthcare Appointment & Management System

Organization: KLANVISION

Project Category: Full Stack Web Development

Project Type: Internship Project

Technology: MERN Stack

Developer: Vennela

---

👩‍💻 Author

Vennela

GitHub: https://github.com/vennela0701

LinkedIn: Add your LinkedIn profile URL here.

---

⭐ Acknowledgement

This project was developed as part of the KLANVISION Full Stack Developer Internship.

The project helped strengthen practical knowledge of frontend development, backend development, REST API integration, database management, authentication, and full-stack application development.

Thank you for visiting this repository!

If you find this project useful, consider giving it a ⭐.

