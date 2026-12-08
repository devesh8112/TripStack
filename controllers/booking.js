const Listing = require("../models/listing");
const Booking = require("../models/booking");

const DAY = 24 * 60 * 60 * 1000;

module.exports.createBooking = async (req, res) => {
    const { id } = req.params;
    const back = (msg) => {
        req.flash("error", msg);
        return res.redirect(`/listings/${id}`);
    };

    const listing = await Listing.findById(id);
    if (!listing) return back("Listing not found");
    if (listing.owner.equals(req.user._id)) return back("You cannot book your own listing");

    const checkIn = new Date(req.body.checkIn);
    const checkOut = new Date(req.body.checkOut);
    const count = (checkOut - checkIn) / DAY;
    const today = new Date(new Date().toISOString().slice(0, 10));

    if (!(count >= 1 && count <= 30) || checkIn < today) return back("Please choose valid dates (max 30 nights)");

    const nights = Array.from({ length: count }, (_, i) => new Date(checkIn.getTime() + i * DAY));

    try {
        await Booking.create({
            listing: id, user: req.user._id, checkIn, checkOut, nights,
            totalPrice: count * listing.price,
        });
    } catch (e) {
        if (e.code === 11000) return back("These dates are already booked");
        throw e;
    }
    req.flash("success", "Booking confirmed!");
    res.redirect("/bookings");
};

module.exports.myBookings = async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id }).populate("listing").sort({ checkIn: 1 });
    res.render("bookings/index.ejs", { bookings });
};

module.exports.cancelBooking = async (req, res) => {
    await Booking.findOneAndDelete({ _id: req.params.bookingId, user: req.user._id });
    req.flash("success", "Booking cancelled");
    res.redirect("/bookings");
};