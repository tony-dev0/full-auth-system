# Full Authentication Lifecycle API

A complete backend authentication and product management system built with Node.js, Express, MongoDB, and JWT. This project demonstrates a practical auth flow for an application, including user registration, login, refresh-token rotation, logout revocation, Google-style auth support, password reset, role-based access control, and product CRUD operations.

## Features

- User registration and login
- JWT-based authentication using HTTP-only cookies
- Refresh token support and logout flow
- Password reset via email
- Role-based authorization for admin and owner users
- Product CRUD endpoints
- Product image upload support with Cloudinary
- Rate limiting for login and password reset endpoints
- Jest and Supertest test coverage for auth routes

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Tokens (JWT)
- bcrypt for password hashing
- Cookie parser and CORS
- Multer for file uploads
- Cloudinary for image storage
- Nodemailer for password reset emails
- Jest and Supertest for testing

## Project Structure

- controllers/ - business logic for authentication, users, and products
- models/ - Mongoose schemas for User and Product
- routes/ - Express route definitions
- utility/ - validation and middleware helpers
- **tests**/ - authentication test suite

## Prerequisites

Before running this project, make sure you have:

- Node.js installed
- MongoDB running or a MongoDB connection string
- A Cloudinary account for image uploads
- SMTP credentials for password reset emails (optional, but recommended)

## Installation

1. Clone the repository
2. Navigate into the project folder
3. Install dependencies

```bash
npm install
```

## Running the Server

Start the development server with:

```bash
npm run dev
```

The API will run at:

```text
http://localhost:5000
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Log in a user
- `POST /api/auth/google` - Google-style auth flow
- `POST /api/auth/logout` - Log out and clear auth cookies
- `POST /api/auth/refresh-token` - Refresh access and refresh tokens
- `POST /api/auth/forgot-password` - Send password reset email
- `POST /api/auth/reset-password` - Reset password with a valid token

### Users

- `GET /api/users` - Get all users (admin/owner only)
- `PUT /api/users/:id` - Update a user (admin/owner only)
- `DELETE /api/users/:id` - Delete a user (owner only)

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get a single product
- `POST /api/products` - Create a product (admin/owner only)
- `PUT /api/products/:id` - Update a product (admin/owner only)
- `DELETE /api/products/:id` - Delete a product (owner only)

## Testing

Run the test suite with:

```bash
npm test
```

## Notes

- In production, set `COOKIE_OPTIONS.secure` to `true` when serving over HTTPS.
- The project is designed as a backend API and is meant to be paired with a frontend client.
- Role-based routes currently support `user`, `admin`, and `owner` roles.
