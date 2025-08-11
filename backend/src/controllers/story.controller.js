import Story from '../models/Story.js';
import User from '../models/User.js';

export async function createStory(req, res) {
  const { mediaUrl, type = 'photo', poll } = req.body;
  if (!mediaUrl) return res.status(400).json({ message: 'mediaUrl required' });
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const story = await Story.create({ userId: req.userId, mediaUrl, type, poll, expiresAt });
  res.status(201).json(story);
}

export async function getStories(req, res) {
  const me = await User.findById(req.userId);
  const followingIds = [...me.following.map((id) => id.toString()), req.userId];
  const stories = await Story.find({ userId: { $in: followingIds }, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .populate('userId', 'username profilePic');
  res.json(stories);
}

export async function viewStory(req, res) {
  const { id } = req.params;
  const story = await Story.findByIdAndUpdate(id, { $addToSet: { viewers: req.userId } }, { new: true });
  if (!story) return res.status(404).json({ message: 'Not found' });
  res.json({ viewers: story.viewers.length });
}

export async function votePoll(req, res) {
  const { id } = req.params;
  const { optionIndex } = req.body;
  const story = await Story.findById(id);
  if (!story || !story.poll || !Array.isArray(story.poll.options)) return res.status(400).json({ message: 'No poll' });
  // remove previous votes
  story.poll.options.forEach((opt, idx) => {
    story.poll.options[idx].votes = opt.votes.filter((u) => u.toString() !== req.userId);
  });
  story.poll.options[optionIndex]?.votes.push(req.userId);
  await story.save();
  res.json({ ok: true });
}