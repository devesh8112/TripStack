const Listing = require("../models/listing");
const { listingSchema } = require("../schema.js");
const categories = require("../utils/categories.js");


// module.exports.index = async (req, res) => {
//     const { category } = req.query;
//     const filter = category ? { category } : {};
//     const allListings = await Listing.find(filter);
//     res.render("listings/index.ejs", { allListings, categories, selectedCategory: category || "" });
// };

module.exports.index = async (req, res) => {
    const { category } = req.query;
    const q = String(req.query.q || "").trim();
    const limit = 12;

    const filter = category ? { category } : {};
    if (q) {
        const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(safe, "i");
        filter.$or = [{ title: regex }, { location: regex }, { country: regex }];
    }

    const total = await Listing.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(totalPages, Math.max(1, parseInt(req.query.page) || 1));

    const allListings = await Listing.find(filter)
        .sort({ _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    res.render("listings/index.ejs", {
        allListings, categories, selectedCategory: category || "", q, page, totalPages,
    });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs", { categories });
};

module.exports.showListing = async (req, res) => {

    let { id } = req.params;
    const listing = await Listing.findById(id).populate({
        path: "reviews", populate: {
            path: "author"
        }
    }).populate("owner");
    if (!listing) {
        req.flash("error", "listing you requested for does not exits !");
        return res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", { listing });

};

module.exports.createListing = async (req, res, next) => {


    let url = req.file.path;
    let filename = req.file.filename;
    console.log(url, "..", filename);
    const newListing = new Listing(req.body.listing);
    //console.log(req.user);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    await newListing.save();
    req.flash("success", "new listing created!");
    res.redirect("/listings");

};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "listing you requested for does not exits !");
        return res.redirect("/listings");
    }
    //res.render("listings/edit.ejs", { listing });

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload/h_300,w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl, categories });

};


module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }
    req.flash("success", "listing updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", " listing deleted!");
    res.redirect("/listings");
};
