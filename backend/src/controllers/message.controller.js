import Message from '../models/Message.js';

export async function createMessage(req, res) {
  const { chatId, to, text = '', imageUrl = '' } = req.body;
  const participants = [req.userId, to];
  const finalChatId = chatId || participants.sort().join(':');
  const message = await Message.create({ chatId: finalChatId, participants, senderId: req.userId, text, imageUrl });
  res.status(201).json(message);
}

export async function getMessages(req, res) {
  const { chatId } = req.params;
  const messages = await Message.find({ chatId }).sort({ createdAt: 1 });
  res.json(messages);
}