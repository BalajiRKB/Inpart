const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['system', 'user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  metrics: {
    depth: Number,
    clarity: Number,
    confidence: Number
  }
});

const SessionSchema = new mongoose.Schema({
  role: String, // e.g., 'nodejs'
  startTime: { type: Date, default: Date.now },
  history: [MessageSchema]
});

module.exports = mongoose.model('Session', SessionSchema);