// API Server - Express + Socket.io for real-time gaming
// خادم API - Express مع Socket.io للألعاب في الوقت الفعلي

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Game sessions storage (in production, use Redis)
const gameSessions = new Map();

// REST API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/games', (req, res) => {
  // Return list of available games
  res.json({
    games: [
      { id: 'tarneeb', name: 'الطرنيب', category: 'cards' },
      { id: 'codenames', name: 'كود نيمز', category: 'words' },
      { id: 'mafia', name: 'مافيا', category: 'social' },
    ],
  });
});

// Socket.io Connection Handler
io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  // Join a game room
  socket.on('join_room', ({ roomId, userId }) => {
    socket.join(roomId);
    console.log(`Player ${userId} joined room ${roomId}`);
    
    // Notify others in the room
    socket.to(roomId).emit('player_joined', { userId, roomId });
  });

  // Create a new game session
  socket.on('create_game', ({ gameType, settings }) => {
    const roomId = `room_${Date.now()}`;
    const session = {
      id: roomId,
      gameType,
      settings,
      players: [],
      state: {},
    };
    
    gameSessions.set(roomId, session);
    socket.join(roomId);
    
    socket.emit('game_created', { roomId, session });
  });

  // Game move handling
  socket.on('game_move', ({ roomId, playerId, action, payload }) => {
    const session = gameSessions.get(roomId);
    if (!session) {
      socket.emit('error', { message: 'Game session not found' });
      return;
    }

    // Broadcast move to all players in the room
    io.to(roomId).emit('move_made', {
      playerId,
      action,
      payload,
      timestamp: Date.now(),
    });
  });

  // Chat messages
  socket.on('chat_message', ({ roomId, userId, message }) => {
    io.to(roomId).emit('chat_message', {
      userId,
      message,
      timestamp: Date.now(),
    });
  });

  // Disconnect handler
  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    
    // Clean up rooms if needed
    gameSessions.forEach((session, roomId) => {
      // Remove player from session
      // If room is empty, delete it
    });
  });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`🎮 Arabic Gaming Platform API running on port ${PORT}`);
  console.log(`📡 Socket.io ready for real-time gaming`);
});

export default app;
