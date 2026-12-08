const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    image: {

        url: String,
        filename: String,
        // url: {
        //     type: String,
        //     default: "https://unsplash.com/photos/the-sun-is-setting-over-the-mountains-in-the-distance-RsCvxI9h2Ew",
        //     set: (v) => v === "" ? "https://unsplash.com/photos/the-sun-is-setting-over-the-mountains-in-the-distance-RsCvxI9h2Ew" : v,
        // },
        // filename: {
        //     type: String,
        //     default: "listingimage"
        // }

    },
    price: Number,
    location: String,
    country: String,
    category: String,
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});



listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});
const listing = mongoose.model("listing", listingSchema);
module.exports = listing;