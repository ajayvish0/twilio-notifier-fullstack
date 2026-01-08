const mongoose = require("mongoose");
const callLogSchema = new mongoose.Schema({
  sid: { type: String, required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  status: { type: String, default: "initiated" },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("CallLog", callLogSchema);
