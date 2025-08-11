import { useEffect, useRef, useState } from 'react';
import api from '../utils/api.js';
import PostCard from '../components/PostCard.jsx';

function useInfiniteFeed() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(true);

  async function load() {
    const { data } = await api.get('/posts/feed', { params: { page, limit: 5 } });
    setItems((prev) => [...prev, ...data]);
    if (data.length < 5) setHasMore(false);
  }

  useEffect(() => { load(); }, [page]);

  return { items, hasMore, loadMore: () => setPage((p) => p + 1), setItems };
}

export default function FeedPage() {
  const { items, hasMore, loadMore, setItems } = useInfiniteFeed();
  const sentinelRef = useRef(null);
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) loadMore();
    }, { rootMargin: '200px' });
    if (sentinelRef.current) io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [hasMore]);

  async function createPost(e) {
    e.preventDefault();
    if (!imageUrl) return alert('Upload an image');
    const { data } = await api.post('/posts', { imageUrl, caption });
    setItems((prev) => [data, ...prev]);
    setCaption(''); setImageUrl('');
  }

  async function uploadToCloudinary(file) {
    const form = new FormData();
    form.append('file', file);
    form.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST', body: form
    });
    const json = await res.json();
    setImageUrl(json.secure_url);
  }

  return (
    <div className="max-w-xl mx-auto p-4 space-y-4">
      <form onSubmit={createPost} className="bg-white dark:bg-zinc-800 rounded shadow p-3 space-y-2">
        <div className="font-semibold">Create Post</div>
        <input type="file" accept="image/*" onChange={(e)=>uploadToCloudinary(e.target.files[0])} />
        {imageUrl && <img src={imageUrl} className="max-h-64 rounded" />}
        <input className="w-full px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="Write a caption..." value={caption} onChange={(e)=>setCaption(e.target.value)} />
        <button className="px-3 py-2 rounded bg-blue-600 text-white">Post</button>
      </form>

      {items.map((p) => (
        <PostCard key={p._id} post={p} onDeleted={(id)=>setItems((prev)=>prev.filter(i=>i._id!==id))} />
      ))}
      <div ref={sentinelRef} />
    </div>
  );
}