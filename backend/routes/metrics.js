
const express = require("express");
const router = express.Router();
const Metric = require("../models/Metric");

// Save monitoring metrics
router.post("/", async (req, res) => {
    try {
        const { cpuUsage, memoryUsage, uptime } = req.body;

        if (
            cpuUsage === undefined ||
            memoryUsage === undefined ||
            uptime === undefined
        ) {
            return res.status(400).json({
                message: "All metric values are required"
            });
        }

        if (
            ![cpuUsage, memoryUsage, uptime].every(
                value => typeof value === "number" && Number.isFinite(value)
            ) ||
            cpuUsage < 0 || cpuUsage > 100 ||
            memoryUsage < 0 || memoryUsage > 100 ||
            uptime < 0
        ) {
            return res.status(400).json({
                message: "Invalid metric values"
            });
        }

        const metric = new Metric({
            cpuUsage,
            memoryUsage,
            uptime
        });

        await metric.save();

        res.status(201).json({
            message: "Metrics saved successfully",
            data: metric
        });

    } catch (error) {
        res.status(500).json({
            message: "Error saving metrics",
            error: error.message
        });
    }
});

// Get all monitoring metrics
router.get("/", async (req, res) => {
    try {
        const metrics = await Metric.find().sort({ timestamp: -1 });

        res.status(200).json(metrics);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching metrics",
            error: error.message
        });
    }
});

module.exports = router;
