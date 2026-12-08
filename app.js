if (process.env.NODE_ENV != "production") {
    require('dotenv').config();
};
console.log(`SECRET ${process.env.SECRET}`);
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingschema, reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");
const listing = require("./models/listing.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js")
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const localStrategy = require("passport-local");
const User = require("./models/user.js");


const MONGO_URL = "mongodb://127.0.0.1:27017/TripStack";
//const dbUrl = process.env.ATLASDB_URL;
main()
    .then(() => {
        console.log("connected to db");
    })
    .catch((err) => {
        console.log(err);
    });
async function main() {
    await mongoose.connect(MONGO_URL);

}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")))
app.use(express.json());


// const store = MongoStore.create({
//     mongoUrl: dbUrl,
//     touchAfter: 24 * 3600,
//     crypto: {
//         secret: "abc@123",
//     },

// });
// store.on("error", (err) => {
//     console.log("ERROR in MONGO SESSION STORE", err);
// });

const sessionOptions = {

    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,

    },
};
app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
//passport.use(new LocalStrategy(user.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
passport.use(new localStrategy(User.authenticate()));


app.use((req, res, next) => {
    res.locals.currUser = req.user;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

const bookingRouter = require("./routes/booking.js");   
app.use("/", bookingRouter);                           

app.all(/(.*)/, (req, res, next) => {
    next(new ExpressError(404, "page not found !"));
});

app.use((err, req, res, next) => {
    let { statuscode = 500, message = "something went wrong !" } = err;
    res.status(statuscode).render("listings/error.ejs", { message })
    // res.status(statuscode).send(message);
});
app.listen(8080, () => {
    console.log("server is listening to the port");
});

