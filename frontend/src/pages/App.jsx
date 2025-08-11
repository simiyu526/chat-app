import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '../store/auth.js';
import api from '../utils/api.js';
import AuthPage from './AuthPage.jsx';
import FeedPage from './FeedPage.jsx';
import ProfilePage from './ProfilePage.jsx';
import ExplorePage from './ExplorePage.jsx';
import MessagesPage from './MessagesPage.jsx';

function RequireAuth({ children }) {
  const token = useAuthStore((s) => s.token);
  return token ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  const { token, user, setAuth, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    async function getMe() {
      if (!token) return;
      try {
        const { data } = await api.get('/auth/me');
        setAuth({ token, user: data });
      } catch (e) {
        logout();
      }
    }
    getMe();
  }, [token]);

  return (
    <div className="min-h-screen text-zinc-900 dark:text-zinc-100 bg-zinc-50 dark:bg-zinc-900">
      <nav className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <Link to="/" className="font-bold text-xl">PhotoSocial</Link>
        <div className="flex items-center gap-3">
          <Link to="/explore" className="hover:underline">Explore</Link>
          {user && <Link to={`/u/${user._id}`} className="hover:underline">Profile</Link>}
          {user && <Link to="/messages" className="hover:underline">Messages</Link>}
          <button onClick={() => document.documentElement.classList.toggle('dark')} className="px-2 py-1 rounded bg-zinc-200 dark:bg-zinc-800">🌓</button>
          {user ? (
            <button onClick={() => { logout(); navigate('/auth'); }} className="px-3 py-1 rounded bg-red-500 text-white">Logout</button>
          ) : (
            <Link to="/auth" className="px-3 py-1 rounded bg-blue-600 text-white">Login</Link>
          )}
        </div>
      </nav>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/" element={<RequireAuth><FeedPage /></RequireAuth>} />
        <Route path="/explore" element={<RequireAuth><ExplorePage /></RequireAuth>} />
        <Route path="/u/:id" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/messages" element={<RequireAuth><MessagesPage /></RequireAuth>} />
      </Routes>
    </div>
  );
}