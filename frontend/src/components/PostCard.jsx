import { useState } from 'react';
import api from '../utils/api.js';

export default function PostCard({ post, onDeleted }) {
  const [likes, setLikes] = useState(post.likes?.length || 0);
  const [reactCounts, setReactCounts] = useState(post.reactions ? Object.fromEntries(Object.entries(post.reactions).map(([k, v]) => [k, v.length])) : {});
  const [comment, setComment] = useState('');

  async function toggleLike() {
    const { data } = await api.post(`/posts/${post._id}/like`);
    setLikes(data.likes);
  }

  async function addComment() {
    if (!comment.trim()) return;
    await api.post(`/posts/${post._id}/comment`, { text: comment });
    setComment('');
  }

  async function react(emoji) {
    const { data } = await api.post(`/posts/${post._id}/react`, { emoji });
    setReactCounts(data.counts);
  }

  async function onDelete() {
    await api.delete(`/posts/${post._id}`);
    onDeleted?.(post._id);
  }

  return (
    <div className="bg-white dark:bg-zinc-800 rounded shadow overflow-hidden">
      <div className="flex items-center gap-2 p-3">
        <img src={post.userId?.profilePic || 'https://placehold.co/40'} className="w-8 h-8 rounded-full" />
        <div className="font-semibold">{post.userId?.username}</div>
      </div>
      <img src={post.imageUrl} alt="post" className="w-full object-cover max-h-[600px]" />
      <div className="p-3 space-y-2">
        <div className="flex items-center gap-3">
          <button onClick={toggleLike}>❤️ {likes}</button>
          <button onClick={() => react('😂')}>😂 {reactCounts['😂']||0}</button>
          <button onClick={() => react('😮')}>😮 {reactCounts['😮']||0}</button>
          <button onClick={() => react('👍')}>👍 {reactCounts['👍']||0}</button>
          <div className="ml-auto text-sm text-zinc-500">#{post.hashtags?.join(' #')}</div>
        </div>
        {post.caption && <div><span className="font-semibold">{post.userId?.username}</span> {post.caption}</div>}
        <div className="flex gap-2">
          <input className="flex-1 px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="Add a comment" value={comment} onChange={(e)=>setComment(e.target.value)} />
          <button onClick={addComment} className="px-3 py-2 rounded bg-zinc-200 dark:bg-zinc-700">Post</button>
        </div>
        {onDeleted && <button onClick={onDelete} className="text-sm text-red-500">Delete</button>}
      </div>
    </div>
  );
}