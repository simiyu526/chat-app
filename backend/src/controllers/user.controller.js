import User from '../models/User.js';
import Post from '../models/Post.js';

export async function getUser(req, res) {
  const { id } = req.params;
  const user = await User.findById(id).select('-password -twoFactorSecret');
  if (!user) return res.status(404).json({ message: 'User not found' });
  const isFollowing = user.followers.some((u) => u.toString() === req.userId);
  res.json({ ...user.toObject(), isFollowing });
}

export async function updateUser(req, res) {
  const { id } = req.params;
  if (id !== req.userId) return res.status(403).json({ message: 'Forbidden' });
  const { bio, profilePic, private: isPrivate } = req.body;
  const updated = await User.findByIdAndUpdate(
    id,
    { $set: { bio, profilePic, private: isPrivate } },
    { new: true }
  ).select('-password -twoFactorSecret');
  res.json(updated);
}

export async function followToggle(req, res) {
  const { id } = req.params; // target user
  if (id === req.userId) return res.status(400).json({ message: "Can't follow yourself" });
  const me = await User.findById(req.userId);
  const target = await User.findById(id);
  if (!target) return res.status(404).json({ message: 'User not found' });
  if (target.blockedUsers.includes(me._id)) return res.status(403).json({ message: 'You are blocked' });

  const already = target.followers.some((u) => u.toString() === req.userId);

  if (already) {
    await User.findByIdAndUpdate(id, { $pull: { followers: me._id } });
    await User.findByIdAndUpdate(req.userId, { $pull: { following: target._id } });
    return res.json({ following: false });
  }

  if (target.private) {
    const requested = target.followRequests.some((u) => u.toString() === req.userId);
    if (!requested) {
      target.followRequests.push(me._id);
      await target.save();
    }
    return res.json({ requested: true });
  }

  await User.findByIdAndUpdate(id, { $addToSet: { followers: me._id } });
  await User.findByIdAndUpdate(req.userId, { $addToSet: { following: target._id } });
  res.json({ following: true });
}

export async function acceptFollow(req, res) {
  const { requesterId } = req.body;
  const me = await User.findById(req.userId);
  if (!me.followRequests.some((u) => u.toString() === requesterId)) return res.status(400).json({ message: 'No request' });
  me.followRequests = me.followRequests.filter((u) => u.toString() !== requesterId);
  me.followers.push(requesterId);
  await me.save();
  await User.findByIdAndUpdate(requesterId, { $addToSet: { following: me._id } });
  res.json({ ok: true });
}

export async function blockUser(req, res) {
  const { id } = req.params;
  if (id === req.userId) return res.status(400).json({ message: "Can't block yourself" });
  await User.findByIdAndUpdate(req.userId, { $addToSet: { blockedUsers: id } });
  res.json({ ok: true });
}

export async function reportUser(req, res) {
  // For MVP simply acknowledge; in real app store a report entry
  res.json({ ok: true });
}

export async function toggleSavePost(req, res) {
  const { postId } = req.body;
  if (!postId) return res.status(400).json({ message: 'postId required' });
  const me = await User.findById(req.userId);
  const has = me.savedPosts.some((p) => p.toString() === postId);
  if (has) me.savedPosts = me.savedPosts.filter((p) => p.toString() !== postId);
  else me.savedPosts.push(postId);
  await me.save();
  res.json({ saved: !has });
}

export async function getSavedPosts(req, res) {
  const me = await User.findById(req.userId);
  const posts = await Post.find({ _id: { $in: me.savedPosts } }).sort({ createdAt: -1 });
  res.json(posts);
}