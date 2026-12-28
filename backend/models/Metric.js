
const mongoose = require("mongoose");

const metricSchema = new mongoose.Schema({
    cpuUsage: {
        type: Number,
        required: true
    },
    memoryUsage: {
        type: Number,
        required: true
    },
    uptime: {
        type: Number,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Metric", metricSchema);
