Saraha Application

# Saraha App

A backend application inspired by the Saraha anonymous messaging platform. Users can create accounts and send anonymous messages to other users.

## 🚀 Features

- User registration and login
- Authentication and authorization
- Send anonymous messages
- Receive and manage messages
- User profile management
- Password hashing and secure authentication
- Email verification / OTP
- Forgot password functionality
- Input validation using joi
- MongoDB database integration
- Redis integration for caching
- Error handling and validation
- RESTful API architecture

## 🛠️ Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose
- Redis
- joi
- JWT
- Argon2
- Nodemailer
- Morgan

## 📁 Project Structure

```text
src/
├── controllers/
├── models/
├── routes/
├── services/
├── middlewares/
├── utils/
├── config/
└── app.js
```

## ⚙️ Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd saraha-app
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
REDIS_URL=your_redis_url
EMAIL_USER=your_email
EMAIL_PASSWORD=your_email_password
```

Start the application:

```bash
npm run dev
```

The server will run on:

```text
http://localhost:3000
```

## 🔐 Authentication

The application uses JWT-based authentication to protect private routes and manage authenticated users.

Passwords are securely hashed before being stored in the database.

> API routes may vary depending on the final project implementation.

## 🧪 Validation

The application uses **Zod** for request validation and **Mongoose** schema validation to ensure that incoming data is valid and secure.

## 🔒 Security

- Password hashing with Argon2
- JWT authentication
- Request validation
- Protected routes
- Environment variables for sensitive information
- Error handling

## 🎯 Purpose

This project was built to practice backend development and strengthen my skills in building scalable RESTful APIs, authentication systems, database design, validation, and backend security.

## 👨‍💻 Author

**Ahmed Hassan**

Backend Developer

- Node.js
- Express.js
- MongoDB
- REST APIs
