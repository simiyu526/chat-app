import Post from '../models/Post.js';
import User from '../models/User.js';
import { extractHashtags } from '../utils/parseHashtags.js';

export async function createPost(req, res) {
  const { imageUrl, caption = '', tags = [] } = req.body;
  if (!imageUrl) return res.status(400).json({ message: 'imageUrl required' });
  const hashtags = extractHashtags(caption);
  const post = await Post.create({ userId: req.userId, imageUrl, caption, tags, hashtags });
  res.status(201).json(post);
}

export async function getFeed(req, res) {
  const { page = 1, limit = 10 } = req.query;
  const me = await User.findById(req.userId);
  const followingIds = [...me.following.map((id) => id.toString()), req.userId];
  const posts = await Post.find({ userId: { $in: followingIds } })
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate('userId', 'username profilePic');
  res.json(posts);
}

export async function likePost(req, res) {
  const { id } = req.params;
  const post = await Post.findById(id);
  if (!post) return res.status(404).json({ message: 'Not found' });
  const has = post.likes.some((u) => u.toString() === req.userId);
  if (has) {
    post.likes = post.likes.filter((u) => u.toString() !== req.userId);
  } else {
    post.likes.push(req.userId);
  }
  await post.save();
  res.json({ likes: post.likes.length, liked: !has });
}

export async function commentPost(req, res) {
  const { id } = req.params;
  const { text } = req.body;
  if (!text) return res.status(400).json({ message: 'text required' });
  const post = await Post.findByIdAndUpdate(
    id,
    { $push: { comments: { userId: req.userId, text } } },
    { new: true }
  ).populate('comments.userId', 'username profilePic');
  res.json(post.comments[post.comments.length - 1]);
}

export async function reactPost(req, res) {
  const { id } = req.params;
  const { emoji } = req.body;
  if (!emoji) return res.status(400).json({ message: 'emoji required' });
  const post = await Post.findById(id);
  if (!post) return res.status(404).json({ message: 'Not found' });
  const list = post.reactions.get(emoji) || [];
  const has = list.some((u) => u.toString() === req.userId);
  const newList = has ? list.filter((u) => u.toString() !== req.userId) : [...list, req.userId];
  post.reactions.set(emoji, newList);
  await post.save();
  res.json({ counts: Object.fromEntries(Array.from(post.reactions.entries()).map(([k, v]) => [k, v.length])) });
}

export async function deletePost(req, res) {
  const { id } = req.params;
  const post = await Post.findById(id);
  if (!post) return res.status(404).json({ message: 'Not found' });
  if (post.userId.toString() !== req.userId) return res.status(403).json({ message: 'Forbidden' });
  await post.deleteOne();
  res.json({ ok: true });
}

export async function explore(req, res) {
  const { page = 1, limit = 12, tag } = req.query;
  const match = tag ? { hashtags: tag.toLowerCase() } : {};
  const posts = await Post.find(match)
    .sort({ likes: -1, createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate('userId', 'username profilePic');
  res.json(posts);
}