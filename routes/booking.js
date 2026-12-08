const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const booking = require("../controllers/booking.js");

router.post("/listings/:id/bookings", isLoggedIn, wrapAsync(booking.createBooking));
router.get("/bookings", isLoggedIn, wrapAsync(booking.myBookings));
router.delete("/bookings/:bookingId", isLoggedIn, wrapAsync(booking.cancelBooking));

module.exports = router;