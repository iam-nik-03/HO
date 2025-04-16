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
// Add this near your other route imports
const dbSelectionRoutes = require("./routes/dbSelectionRoutes");

// Modify your MongoDB connection to be dynamic
let currentDB = "opticalShopDB"; // default database

// Create a function to connect to MongoDB
const connectToDB = (dbName) => {
  return mongoose.connect(`mongodb://127.0.0.1:27017/${dbName}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
};

// Initial connection
connectToDB(currentDB)
  .then(() => console.log(`Connected to MongoDB: ${currentDB}`))
  .catch((err) => console.error(err));

// Add dbSelection routes before auth routes
app.use("/", dbSelectionRoutes);

// Make currentDB available to all routes
app.use((req, res, next) => {
  req.currentDB = currentDB;
  next();
});

// Add a route to change database (protected by auth)
app.post("/change-database", isAuthenticated, (req, res) => {
  const newDB = req.body.dbName;
  mongoose.connection.close()
    .then(() => connectToDB(newDB))
    .then(() => {
      currentDB = newDB;
      req.session.currentDB = newDB; // Store in session
      res.redirect("/");
    })
    .catch(err => {
      console.error("Database switch failed:", err);
      res.redirect("/?error=db_switch_failed");
    });
});
// Auth routes
app.use("/", authRoutes);

// Middleware to protect routes
app.use(isAuthenticated);

// Home page
// In your index route handler
app.get("/", (req, res) => {
  res.render("index", {
    currentDB: req.session.currentDB || "opticalShopDB"
    // ... any other variables you're passing
  });
});
// Add this route before your protected routes
app.post("/change-database", (req, res) => {
  const newDB = req.body.dbName;
  mongoose.connection.close()
    .then(() => connectToDB(newDB))
    .then(() => {
      req.session.currentDB = newDB;
      res.redirect("/");
    })
    .catch(err => {
      console.error("Database switch failed:", err);
      res.redirect("/?error=db_switch_failed");
    });
});

// Protected routes
app.use("/", customerRoutes);



app.use("/analytics", analyticsRoutes);



// Start the server
app.listen(4000, "0.0.0.0", () => {
  console.log("Server running on http://localhost:4000");
});
