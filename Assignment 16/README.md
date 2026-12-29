# CampusFlow – Secure User Account & Password Recovery System

CampusFlow is a student account management system developed as part of my **Backend Development course at SMIT**. It provides secure student registration, email verification, login, password recovery, and student profile management, along with administrative features.

## Features

### Student Features
- Student registration with email validation
- Profile image upload using Cloudinary
- Email verification before login
- Secure login and JWT-based authentication
- Forgot password and password reset through email
- View and update student profile
- Update or remove profile image

### Admin Features
- Admin login
- View the student list
- Remove student accounts

### Security Features
- Password hashing with bcrypt
- Secure, hashed email-verification and password-reset tokens
- Time-limited, one-time verification and reset tokens
- Login and password-recovery rate limiting
- Input validation using Express Validator
- Security headers using Helmet
- Protected routes and centralized error handling

## Screenshots

Add the screenshots folder to the project root using these filenames:

| Screen | Preview |
|---|---|
| Student Dashboard | ![Student Dashboard](screenshots/01-student-dashboard.png) |
| Registration | ![Registration](screenshots/02-registration.png) |
| Email Verification | ![Email Verification](screenshots/03-email-verification.png) |
| Login | ![Login](screenshots/04-login.png) |
| Forgot Password | ![Forgot Password](screenshots/05-forgot-password.png) |
| Reset Password | ![Reset Password](screenshots/06-reset-password.png) |
| Admin Dashboard | ![Admin Dashboard](screenshots/07-admin-dashboard.png) |
| Student Management | ![Student Management](screenshots/08-student-management.png) |

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Authentication & Security:** bcrypt, JSON Web Token (JWT), Node.js Crypto, Helmet, Express Rate Limit, Express Validator
- **Image Uploads:** Multer, Cloudinary
- **Email Service:** Nodemailer
- **Other:** CORS

## Project Structure

```text
CampusFlow/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── public/
├── .env.example
├── .gitignore
├── package.json
├── seedAdmin.js
└── server.js
```

*The exact folder structure may vary depending on the final project files.*

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   ```

2. Open the project folder:

   ```bash
   cd CampusFlow
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project root and add the required environment variables. Use `.env.example` as a guide.

5. Seed the administrator account if required:

   ```bash
   node seedAdmin.js
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open the application in your browser:

   ```text
   http://localhost:5000
   ```

**Important:** Never upload your actual `.env` file, passwords, API keys, database connection string, email app password, or authentication tokens to GitHub. Keep `.env` in `.gitignore`.

## Main Authentication API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| GET | `/api/auth/verify/:token` | Verify student email |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password/:token` | Reset password |

Student and admin functionality is provided through the `/api/student` and `/api/admin` route groups.

## External Services

- **MongoDB Atlas** – database hosting
- **Cloudinary** – profile image storage
- **Email service** – email verification and password recovery

These services require their own credentials and environment-variable configuration.

## Learning Outcomes

Through CampusFlow, I gained practical experience with:
- Building REST APIs using Node.js and Express.js
- Connecting an application to MongoDB using Mongoose
- Implementing authentication and authorization
- Hashing passwords and handling secure tokens
- Sending verification and password-reset emails
- Uploading and managing images with Cloudinary
- Applying validation, rate limiting, and security middleware

## Acknowledgement

Developed as part of the **Backend Development course at SMIT**.
