import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import postRoutes from './routes/post.routes.js';
import storyRoutes from './routes/story.routes.js';
import messageRoutes from './routes/message.routes.js';
import { authSocketMiddleware, registerSocketHandlers } from './utils/socket.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || '*', credentials: false }));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

const limiter = rateLimit({ windowMs: 60 * 1000, max: 120 });
app.use(limiter);

// Health and version
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/messages', messageRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

// Mongo connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/photo_social';
async function connectMongo() {
  if (process.env.USE_MEMORY_MONGO === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    console.log('MongoDB (memory) connected');
  } else {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected');
  }
}
connectMongo().catch((e) => {
  console.error('Mongo connection error', e);
  process.exit(1);
});

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);

// Socket.IO
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN?.split(',') || '*',
    methods: ['GET', 'POST']
  }
});

io.use(authSocketMiddleware);
io.on('connection', (socket) => registerSocketHandlers(io, socket));

server.listen(PORT, () => {
  console.log(`Server listening on :${PORT}`);
});