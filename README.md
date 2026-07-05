# VoyageIQ v2.0 - Travel Booking Platform

VoyageIQ is a full-stack travel booking web application that lets users explore destinations, view place details, book hotels, and reserve travel tickets through a guided booking flow.

## Overview

The project includes:

- Destination exploration from country to places to hotels
- Hotel booking and booking history
- Bus, train, and flight booking
- Authentication and dashboard features
- A chatbot assistant for travel-related guidance

## Features

### Destination flow

1. Choose a country from the available destinations.
2. Explore landmarks, food, shopping, and other place details.
3. Book a hotel near the selected destination.

### Trip planner

- Day-wise travel suggestions
- Budget estimates and stay recommendations
- Pre-built plans for selected destinations

### Travel system

- Bus, train, and flight booking flow
- Route, date, passenger, and seat selection
- Payment summary and booking confirmation

### Dashboard

- View hotel bookings
- View travel tickets
- Track booking totals and spending

### Chatbot

- Answers destination, food, transport, and budget questions
- Available across the site

## Tech Stack

- Frontend: HTML5, CSS3, JavaScript, jQuery
- Backend: Node.js, Express
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs
- Security and utilities: helmet, cors, dotenv, nodemailer

## Project Structure

```text
voyageiq/
├── client/
│   ├── index.html
│   ├── travel.html
│   ├── dashboard.html
│   ├── login.html
│   ├── signup.html
│   ├── listing.html
│   ├── booking.html
│   └── assets/
│       ├── css/
│       └── js/
└── server/
    ├── index.js
    ├── models/
    └── routes/
```

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

Create a `.env` file from `.env.example` and update the values if needed.

Example:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/voyageiq
CLIENT_URL=http://localhost:5000
```

### 3. Seed sample data

```bash
npm run seed
```

Optional admin seed:

```bash
npm run seed-admin
```

### 4. Start the application

```bash
npm start
```

For development mode:

```bash
npm run dev
```

### 5. Open in browser

Go to:

```text
http://localhost:5000
```

## Available Scripts

- `npm start` - start the server
- `npm run dev` - start the server with nodemon
- `npm run seed` - seed sample hotel data
- `npm run seed-admin` - seed admin data

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/listings | Get all hotel listings |
| GET | /api/search | Search hotels by destination |
| POST | /api/bookings | Create a hotel booking |
| GET | /api/bookings/my | Get my hotel bookings |
| POST | /api/travel | Create a travel ticket |
| GET | /api/travel/my | Get my travel tickets |
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Login a user |
| GET | /api/health | Server health check |

## Git Upload Notes

Commit the source code, configuration, and documentation files only:

- `client/`
- `server/`
- `package.json`
- `package-lock.json`
- `README.md`
- `.gitignore`
- `.env.example`

Do not commit:

- `node_modules/`
- `.env`
- any secrets, passwords, or private API keys

## License

Add a license file if you want to publish this project publicly.
