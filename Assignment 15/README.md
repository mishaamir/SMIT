# Student Profile & Secure Account Management API

A student management application with a responsive frontend and REST API built using HTML, CSS, JavaScript, Node.js, Express, MongoDB Atlas and Mongoose. It includes student registration, password hashing, JWT authentication, Cloudinary profile-picture uploads, welcome emails, admin permissions and API security.

## 1. Requirements

Install Node.js and npm. Create accounts/configuration for MongoDB Atlas, Cloudinary and a test email account.

## 2. Install

```bash
npm install
```

Copy `.env.example` to `.env` and add your own values. Never upload `.env` to GitHub.

## 3. Environment setup

- `MONGODB_URI`: MongoDB Atlas connection string.
- `ACCESS_TOKEN_SECRET`: long random secret used to sign access tokens.
- `CLIENT_ORIGIN`: allowed frontend origin; assignment uses `http://localhost:3000`.
- Cloudinary values: available in the Cloudinary dashboard.
- Email values: SMTP details for an approved test email account.
- Admin values: credentials used only by the seed script.

## 4. Run

```bash
npm run dev
```

API base URL: `http://localhost:5000`

Create the separate admin account once:

```bash
npm run seed:admin
```

Do not create an admin role through public registration. Change the sample admin password in `.env`.

## 5. Frontend

A responsive CampusFlow interface is included in the `public` folder. It uses the same Express server, so no separate frontend server is needed.

After configuring `.env` and starting the project with `npm run dev`, open:

```text
http://localhost:5000
```

The frontend includes:
- Student registration and login.
- A personal dashboard and profile page.
- Profile-picture upload (JPG/PNG, maximum 2 MB).
- An admin-only student directory with search and delete actions.
- Responsive layout for desktop and mobile.

The frontend stores the short-lived access token in browser local storage. When the 15-minute token expires, sign in again.

## 6. API endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public (5 requests / 15 minutes) |
| GET | `/api/student/profile` | Authenticated |
| PATCH | `/api/student/profile-image` | Authenticated |
| GET | `/api/admin/students` | Admin |
| DELETE | `/api/admin/students/:id` | Admin |

### Register

POST `/api/auth/register` with raw JSON:

```json
{
  "name": "Ayesha Khan",
  "email": "ayesha@example.com",
  "password": "StrongPass123!",
  "course": "BS Software Engineering"
}
```

The role is always assigned as `student`. A welcome email is sent after registration when SMTP is configured.

### Login

POST `/api/auth/login`:

```json
{
  "email": "ayesha@example.com",
  "password": "StrongPass123!"
}
```

Copy `accessToken` from the response.

### View own profile

GET `/api/student/profile`

In Postman select Authorization → Bearer Token and paste the access token.

### Update profile picture

PATCH `/api/student/profile-image`

Select Body → form-data. Add key `profileImage`, change its type to File, and choose a JPG, JPEG or PNG file no larger than 2 MB. Include the Bearer token.

### Admin endpoints

First run `npm run seed:admin`, then log in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

- GET `/api/admin/students`
- DELETE `/api/admin/students/:id`

A student token receives HTTP 403 on admin-only routes.

## 7. Expected status codes

- 201: registration successful
- 200: login/profile/update successful
- 400: invalid input or unsupported image
- 401: missing/invalid token or incorrect login
- 403: authenticated student attempts admin route
- 404: route/student not found
- 409: duplicate email
- 413: image larger than 2 MB
- 429: sixth login request within 15 minutes

## 8. Security features

- bcrypt hashes passwords with 12 salt rounds; password field is excluded from normal queries and responses.
- JWT is signed using an environment secret and expires in 15 minutes.
- Authentication verifies the token; role middleware checks admin permission.
- Helmet adds security headers.
- CORS allows the configured frontend origin.
- Express Rate Limit restricts login attempts to five in fifteen minutes.
- Express Validator checks registration and login input.
- Multer uses memory storage and accepts only JPG/JPEG/PNG up to 2 MB.
- Secrets are stored in `.env`, which is ignored by Git.

## 9. NodeMailer & Cloudinary Integration

NodeMailer Email Testing

Verify the following email functionality:

Successful student registration with welcome email.
Welcome email received at the registered email address.
SMTP configuration working correctly.
Cloudinary Image Upload Testing

Verify the following image upload functionality:

Successful profile picture upload.
Uploaded image stored in Cloudinary.
Image URL saved in MongoDB.
Uploaded profile picture displayed on student profile.
Unsupported image format rejected (400).
Image larger than 2 MB rejected (413).

## 10. Notes

Registration and profile-picture upload are separate endpoints, matching the required API endpoint list. The profile image URL is initially `null` and is saved after the authenticated upload.

For production, use HTTPS, a shared rate-limit store, centralized logging/error handling, stricter upload content inspection, Cloudinary cleanup when replacing/deleting images, and a persistent refresh-token session design with hashed refresh tokens, rotation and revocation. This assignment requires a 15-minute access token and does not require a refresh endpoint.
