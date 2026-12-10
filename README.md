# TripStack

A full-stack property booking web app where users can list places, book stays, and leave reviews.

**Live demo:** https://tripstack-uafd.onrender.com
_(Hosted on a free plan, so the first load may take about a minute.)_

## Screenshots

### Home

![Home](screenshot/home.png)

### Listing with map

![Listing](screenshot/listing.png)

### My Bookings

![Bookings](screenshot/map.png)

## Features

- User signup/login with Passport.js (sessions stored in MongoDB)
- Create, edit and delete listings with photo upload (Cloudinary)
- Owner-only access for editing and deleting listings and reviews
- Booking system that prevents double bookings (unique compound index in MongoDB)
- Reviews and ratings
- Search, category filter and pagination
- Map for each listing (Leaflet + OpenStreetMap)
- Security: Helmet, rate limiting on login/signup, input validation with Joi

## Tech Stack

Node.js, Express 5, MongoDB (Mongoose), EJS, Passport.js, Cloudinary, Bootstrap

## How double booking is prevented

Each booked night is stored in the `nights` array, and a unique index on `{ listing, nights }` makes the database reject any overlapping booking, even for simultaneous requests.

## Run locally

```bash
git clone https://github.com/devesh8112/TripStack.git
cd TripStack
npm install
```

Create a `.env` file (see `.env.example`):

```
CLOUD_NAME=
CLOUD_API_KEY=
CLOUD_API_SECRET=
MONGO_URL=
SECRET=
```

Then run `npm start` and open http://localhost:8080

## Future improvements

- Online payments (Razorpay)
- Automated tests
- AI-generated listing descriptions

## Author

Devesh | [GitHub](https://github.com/devesh8112)
