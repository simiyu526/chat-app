import jwt from 'jsonwebtoken';
import Message from '../models/Message.js';

const userIdToSockets = new Map();
const socketIdToUserId = new Map();

export function authSocketMiddleware(socket, next) {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers['authorization']?.replace('Bearer ', '');
    if (!token) return next();
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev');
    socket.userId = decoded.id;
    next();
  } catch (e) {
    // allow connection without auth for public sockets (e.g., story updates), but no DM features
    next();
  }
}

export function registerSocketHandlers(io, socket) {
  if (socket.userId) {
    const sockets = userIdToSockets.get(socket.userId) || new Set();
    sockets.add(socket.id);
    userIdToSockets.set(socket.userId, sockets);
    socketIdToUserId.set(socket.id, socket.userId);
  }

  socket.on('typing', (payload) => {
    // payload: { toUserId, chatId }
    if (!socket.userId) return;
    const sockets = userIdToSockets.get(payload.toUserId);
    if (sockets) {
      for (const sid of sockets) io.to(sid).emit('typing', { chatId: payload.chatId, fromUserId: socket.userId });
    }
  });

  socket.on('message:send', async (payload, cb) => {
    try {
      if (!socket.userId) return;
      const { chatId, toUserId, text = '', imageUrl = '' } = payload;
      const participants = [socket.userId, toUserId];
      const finalChatId = chatId || participants.sort().join(':');
      const message = await Message.create({
        chatId: finalChatId,
        participants,
        senderId: socket.userId,
        text,
        imageUrl
      });
      const sockets = userIdToSockets.get(toUserId);
      if (sockets) {
        for (const sid of sockets) io.to(sid).emit('message:new', { message });
      }
      // echo back to sender for confirmation
      cb?.({ ok: true, message });
    } catch (e) {
      cb?.({ ok: false, error: e.message });
    }
  });

  socket.on('message:seen', async ({ chatId }) => {
    if (!socket.userId) return;
    await Message.updateMany({ chatId, senderId: { $ne: socket.userId }, seen: false }, { $set: { seen: true } });
  });

  socket.on('disconnect', () => {
    const uid = socketIdToUserId.get(socket.id);
    if (uid) {
      const sockets = userIdToSockets.get(uid);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) userIdToSockets.delete(uid);
      }
      socketIdToUserId.delete(socket.id);
    }
  });
}