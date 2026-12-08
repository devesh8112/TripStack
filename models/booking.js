const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema({
    listing: { type: Schema.Types.ObjectId, ref: "listing", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    nights: [Date],
    totalPrice: { type: Number, required: true },
}, { timestamps: true });

// एक listing की एक रात सिर्फ़ एक बार book होगी
bookingSchema.index({ listing: 1, nights: 1 }, { unique: true });

module.exports = mongoose.model("Booking", bookingSchema);