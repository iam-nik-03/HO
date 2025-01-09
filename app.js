const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const ejsMate = require("ejs-mate");

const customerRoutes = require("./routes/customerRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(express.static("public"));
const expenseRoutes = require("./routes/expenseRoutes");
app.use(expenseRoutes);

// Use ejs-mate for layout support
app.engine("ejs", ejsMate);
app.use("/", analyticsRoutes);

// MongoDB connection
mongoose
  .connect("mongodb://127.0.0.1:27017/opticalShopDB1", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error(err));

// Home route
app.get("/", (req, res) => res.render("index"));

// Use customer routes
app.use("/", customerRoutes);

// Use analytics routes
app.use("/analytics", analyticsRoutes);

// Start the server
app.listen(4000, "0.0.0.0", () => {
  console.log("Server running on http://localhost:4000");
});
