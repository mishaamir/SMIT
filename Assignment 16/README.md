# Assignment 16 – Secure User Account & Password Recovery System

## Project Overview

This project is a secure student account management system developed using Node.js, Express.js, MongoDB, and JavaScript.

It provides student registration, email verification, secure login, forgot password, and password reset functionality. The application focuses on protecting user accounts through password hashing, secure tokens, and request rate limiting.

## Features

- Student registration
- Profile image upload using Cloudinary
- Email validation and duplicate email prevention
- Password hashing using bcrypt
- Email verification using secure tokens
- Email verification token expiry (15 minutes)
- Login for verified student accounts
- JWT-based authentication
- Forgot password functionality
- Password reset through email
- Secure, one-time password reset tokens
- Password reset token expiry (15 minutes)
- Login and recovery rate limiting
- Input validation and error handling

## Technologies Used

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas
- Mongoose

**Libraries and Services**
- bcrypt
- JSON Web Token (JWT)
- Crypto
- Express Validator
- Express Rate Limit
- Helmet
- Multer
- Cloudinary
- Nodemailer

## Project Structure

```text
Assignment 16/
│
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── public/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Installation and Setup

### 1. Install Dependencies

Open the project terminal and run:

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory and configure the following:

- MongoDB connection string
- Access token secret
- Cloudinary credentials
- Gmail email address
- Gmail app password
- Server port
- Client origin

Refer to `.env.example` for the required variable names.

**Important:** Never share or upload your actual `.env` file because it contains sensitive credentials.

### 3. Run the Application

Start the development server:

```bash
npm run dev
```

### 4. Open the Application

Open the following URL in your browser:

```text
http://localhost:5000
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api/auth
```

| Method | Endpoint | Description |
|---|---|---|
| POST | /register | Register a new student |
| GET | /verify/:token | Verify student email |
| POST | /login | Authenticate student |
| POST | /forgot-password | Request password reset |
| POST | /reset-password/:token | Reset password |

## Security Features

- Passwords are hashed using bcrypt before database storage.
- Verification and reset tokens are generated using Node.js Crypto.
- Only hashed tokens are stored in MongoDB.
- Verification and reset tokens expire after 15 minutes.
- Reset tokens can only be used once.
- Unverified student accounts cannot log in.
- Rate limiting protects authentication and recovery endpoints.
- Helmet adds security-related HTTP headers.
- Environment variables protect sensitive credentials.

## Testing

The application was tested for the following scenarios:

1. Successful student registration.
2. Duplicate email registration.
3. Invalid email validation.
4. Password length validation.
5. Profile image upload.
6. Email verification.
7. Login restriction for unverified users.
8. Successful login after verification.
9. Forgot password request.
10. Password reset using the email link.
11. Expired and reused reset token rejection.
12. Old password rejection after password reset.
13. Successful login with the new password.
14. Rate limiting functionality.

## External Services

- **MongoDB Atlas:** Database storage.
- **Cloudinary:** Profile image storage.
- **Gmail and Nodemailer:** Email verification and password recovery emails.

## Conclusion

This project demonstrates secure user authentication and password recovery using modern web development technologies. It implements email verification, password hashing, token-based security, and database integration to provide a secure student account management system.