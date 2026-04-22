// Model: Worker profile and availabilityconst mongoose = require("mongoose");

const workerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  skills: {
    type: [String],
    default: [],
  },
  availability: {
    type: String,
    enum: ["available", "busy"],
    default: "available",
  },
  jobHistory: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Worker", workerSchema);