// app.js or server.js

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const ejsMate = require("ejs-mate");
const session = require("express-session");

const customerRoutes = require("./routes/customerRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const authRoutes = require("./routes/auth");
const isAuthenticated = require("./middleware/auth");

const app = express();

// View engine and layout support
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(session({
  secret: "yourSecretKey",
  resave: false,
  saveUninitialized: false
}));

// MongoDB connection
mongoose
  .connect("mongodb://127.0.0.1:27017/opticalShopDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error(err));

// Auth routes
app.use("/", authRoutes);

// Middleware to protect routes
app.use(isAuthenticated);

// Home page
app.get("/", (req, res) => res.render("index"));

// Protected routes
app.use("/", customerRoutes);



app.use("/analytics", analyticsRoutes);



// Start the server
app.listen(4000, "0.0.0.0", () => {
  console.log("Server running on http://localhost:4000");
});
