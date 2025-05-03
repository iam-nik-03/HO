const Customer = require('../models/Customer');

exports.getAnalytics = async (req, res) => {
    try {
        // Gender Statistics
        const maleCount = await Customer.countDocuments({ gender: 'Male' });
        const femaleCount = await Customer.countDocuments({ gender: 'Female' });
        const otherCount = await Customer.countDocuments({ gender: 'Other' });

        // Lens Type Sales Statistics
        const lensTypeCount = await Customer.aggregate([
            { $group: { _id: "$lensType", count: { $sum: 1 } } },
            { $match: { count: { $gt: 0 } } },
            { $sort: { count: -1 } }
        ]);

        // Specs Type Statistics
        const specsTypeCount = await Customer.aggregate([
            { $group: { _id: "$specsType", count: { $sum: 1 } } },
            { $match: { count: { $gt: 0 } } },
            { $sort: { count: -1 } }
        ]);

        // Financial Data with Payment Breakdown
        const financialData = await Customer.aggregate([
            {
                $group: {
                    _id: null,
                    totalIncome: { $sum: "$mrp" },
                    avgSellingPrice: { $avg: "$mrp" },
                    totalCash: { $sum: "$payments.cash" },
                    totalUpi: { $sum: "$payments.upi" },
                    totalCard: { $sum: "$payments.card" },
                    cashTransactions: {
                        $sum: { $cond: [{ $gt: ["$payments.cash", 0] }, 1, 0] }
                    },
                    upiTransactions: {
                        $sum: { $cond: [{ $gt: ["$payments.upi", 0] }, 1, 0] }
                    },
                    cardTransactions: {
                        $sum: { $cond: [{ $gt: ["$payments.card", 0] }, 1, 0] }
                    }
                }
            }
        ]);

        const financialResult = financialData[0] || {
            totalIncome: 0,
            avgSellingPrice: 0,
            totalCash: 0,
            totalUpi: 0,
            totalCard: 0,
            cashTransactions: 0,
            upiTransactions: 0,
            cardTransactions: 0
        };

        // Render analytics view
        res.render('analytics', {
            maleCount,
            femaleCount,
            otherCount,
            lensTypeCount,
            specsTypeCount,
            totalIncome: financialResult.totalIncome.toFixed(2),
            avgSellingPrice: financialResult.avgSellingPrice.toFixed(2),
            totalCash: financialResult.totalCash,
            totalUpi: financialResult.totalUpi,
            totalCard: financialResult.totalCard,
            cashTransactions: financialResult.cashTransactions,
            upiTransactions: financialResult.upiTransactions,
            cardTransactions: financialResult.cardTransactions
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching analytics data");
    }
};

// Controller function for Monthly Income Page with accurate filtering
exports.getMonthlyIncome = async (req, res) => {
    try {
        let { month, year } = req.query;
        
        // Parse month and year as integers only if provided
        month = month ? parseInt(month) : null;
        year = year ? parseInt(year) : null;

        // Build the aggregation pipeline dynamically
        const matchStage = {};
        if (month) matchStage["$expr"] = { $eq: [{ $month: "$createdAt" }, month] };
        if (year) matchStage["$expr"] = matchStage["$expr"] 
            ? { $and: [matchStage["$expr"], { $eq: [{ $year: "$createdAt" }, year] }] }
            : { $eq: [{ $year: "$createdAt" }, year] };

        const monthlyIncomeData = await Customer.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: {
                        month: { $month: "$createdAt" },
                        year: { $year: "$createdAt" },
                    },
                    total: { $sum: "$mrp" },
                    cash: { $sum: "$payments.cash" },
                    upi: { $sum: "$payments.upi" },
                    card: { $sum: "$payments.card" }
                }
            },
            { $sort: { "_id.year": -1, "_id.month": -1 } },
        ]);

        res.render("monthlyIncome", {
            monthlyIncomeData,
            selectedMonth: month || "",
            selectedYear: year || "",
        });
    } catch (error) {
        console.error("Error fetching monthly income data:", error);
        res.status(500).send("Internal Server Error");
    }
};

