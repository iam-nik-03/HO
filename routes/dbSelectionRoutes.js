// routes/dbSelectionRoutes.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

// Route to show database selection page
router.get("/select-database", (req, res) => {
  // You might want to scan available databases or just show known options
  const availableDBs = [
    { name: "Main Database", value: "opticalShopDB" },
    { name: "Branch 1 Database", value: "opticalShopDBCamp" },
    { name: "Branch 2 Database", value: "opticalShopDB_branch2" },
    { name: "Test Database", value: "opticalShopDB_test" }
  ];
  
  res.render("selectDatabase", { 
    title: "Select Database",
    databases: availableDBs,
    currentDB: req.session.currentDB || "opticalShopDB"
  });
});

module.exports = router;