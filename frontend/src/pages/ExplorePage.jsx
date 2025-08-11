import { useEffect, useRef, useState } from 'react';
import api from '../utils/api.js';

export default function ExplorePage() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef(null);

  useEffect(() => {
    async function load() {
      const { data } = await api.get('/posts/explore', { params: { page, limit: 12 } });
      setItems((prev) => [...prev, ...data]);
      if (data.length < 12) setHasMore(false);
    }
    load();
  }, [page]);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) setPage((p)=>p+1);
    }, { rootMargin: '200px' });
    if (sentinelRef.current) io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [hasMore]);

  return (
    <div className="max-w-5xl mx-auto p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
      {items.map((p) => (
        <img key={p._id} src={p.imageUrl} className="w-full h-48 object-cover rounded" />
      ))}
      <div ref={sentinelRef} />
    </div>
  );
}