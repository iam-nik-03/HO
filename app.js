const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const ejsMate = require("ejs-mate");
const path = require("path");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.engine("ejs", ejsMate);

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/customerDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1); // Exit if DB connection fails
  });

// Route Imports (Check if modules exist)
let customerRoutes, analyticsRoutes, whatsappRoutes;
try {
  customerRoutes = require("./routes/customerRoutes");
  analyticsRoutes = require("./routes/analyticsRoutes");
  whatsappRoutes = require("./routes/whatsappRoutes");
} catch (err) {
  console.error("❌ Route Import Error:", err.message);
  process.exit(1); // Exit if required routes are missing
}

// Routes
app.use("/", customerRoutes);
app.use("/analytics", analyticsRoutes);
app.use("/", whatsappRoutes);

// Home Route
app.get("/", (req, res) => res.render("index"));

// Server Listener
const PORT = 4000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
