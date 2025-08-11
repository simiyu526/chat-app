import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api.js';
import PostCard from '../components/PostCard.jsx';
import { useAuthStore } from '../store/auth.js';

export default function ProfilePage() {
  const { id } = useParams();
  const me = useAuthStore((s) => s.user);
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    async function load() {
      const { data } = await api.get(`/users/${id}`);
      setUser(data);
      // naive: fetch posts by user via explore filter until a dedicated route exists
      const { data: exp } = await api.get('/posts/explore');
      setPosts(exp.filter((p) => p.userId?._id === id));
    }
    load();
  }, [id]);

  if (!user) return null;
  const isMe = me?._id === id;

  async function followToggle() {
    const { data } = await api.post(`/users/${id}/follow`);
    if (data.following) setUser({ ...user, followers: [...user.followers, me._id] });
    else if (data.requested) alert('Follow request sent');
    else setUser({ ...user, followers: user.followers.filter((f) => f !== me._id) });
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center gap-6">
        <img src={user.profilePic || 'https://placehold.co/100'} className="w-24 h-24 rounded-full" />
        <div>
          <div className="text-2xl font-bold">{user.username}</div>
          <div className="text-zinc-500">{user.bio}</div>
          <div className="flex gap-4 mt-2 text-sm">
            <div><b>{user.followers?.length||0}</b> followers</div>
            <div><b>{user.following?.length||0}</b> following</div>
          </div>
          {!isMe && (
            <button onClick={followToggle} className="mt-3 px-3 py-1 rounded bg-blue-600 text-white">{user.isFollowing ? 'Unfollow' : 'Follow'}</button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
        {posts.map((p) => (
          <img key={p._id} src={p.imageUrl} className="w-full h-48 object-cover rounded" />
        ))}
      </div>
    </div>
  );
}