const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const { generateInitialQuestion, generateFollowUp } = require('./lib/gemini');
const Session = require('./models/Session');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Vite default port
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/interview-prep-pro')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// API Routes
app.post('/api/session', async (req, res) => {
  try {
    const { role } = req.body;
    const initialQuestion = await generateInitialQuestion(role);
    
    const session = new Session({
      role,
      history: [{ role: 'assistant', content: initialQuestion }]
    });
    
    await session.save();
    res.json(session);
  } catch (error) {
    console.error("Session Creation Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/session/:id', async (req, res) => {
    const session = await Session.findById(req.params.id);
    res.json(session);
});

// Socket.io Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_session', (sessionId) => {
    socket.join(sessionId);
  });

  socket.on('send_message', async ({ sessionId, content }) => {
    try {
      const session = await Session.findById(sessionId);
      if (!session) return;

      // 1. Save User Message
      session.history.push({ role: 'user', content });
      await session.save();
      
      // Emit user message immediately for feedback
      io.to(sessionId).emit('message_update', session.history);

      // 2. Generate Gemini Response
      const responseData = await generateFollowUp(session.history, content);
      
      // 3. Save Assistant Message + Scores
      session.history.push({
        role: 'assistant',
        content: responseData.text,
        metrics: responseData.scores
      });
      await session.save();

      // Emit assistant response
      io.to(sessionId).emit('message_update', session.history);

    } catch (err) {
      console.error(err);
      socket.emit('error', 'Failed to process message');
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});