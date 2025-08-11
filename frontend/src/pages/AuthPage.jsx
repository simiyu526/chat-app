import { useState } from 'react';
import api from '../utils/api.js';
import { useAuthStore } from '../store/auth.js';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '', otp: '' });
  const setAuth = useAuthStore((s) => s.setAuth);

  async function onSubmit(e) {
    e.preventDefault();
    try {
      if (mode === 'register') {
        const { data } = await api.post('/auth/register', { username: form.username, email: form.email, password: form.password });
        setAuth({ token: data.token, user: data.user });
      } else {
        const { data } = await api.post('/auth/login', { emailOrUsername: form.email || form.username, password: form.password, otp: form.otp || undefined });
        setAuth({ token: data.token, user: data.user });
      }
    } catch (e) {
      if (e.response?.data?.message === '2FA_REQUIRED') alert('Enter OTP code from your authenticator app');
      else alert(e.response?.data?.message || 'Error');
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12 p-6 bg-white dark:bg-zinc-800 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">{mode === 'login' ? 'Login' : 'Create account'}</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        {mode === 'register' && (
          <input className="w-full px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        )}
        <input className="w-full px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="Email or Username" value={mode==='login' ? (form.email || form.username) : form.email} onChange={(e) => mode==='login' ? setForm({ ...form, email: e.target.value }) : setForm({ ...form, email: e.target.value })} />
        <input type="password" className="w-full px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {mode==='login' && (
          <input className="w-full px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="OTP (if 2FA enabled)" value={form.otp} onChange={(e) => setForm({ ...form, otp: e.target.value })} />
        )}
        <button className="w-full py-2 rounded bg-blue-600 text-white">{mode==='login' ? 'Login' : 'Sign up'}</button>
      </form>
      <div className="mt-4 text-sm">
        {mode==='login' ? (
          <button className="underline" onClick={() => setMode('register')}>Need an account? Sign up</button>
        ) : (
          <button className="underline" onClick={() => setMode('login')}>Have an account? Login</button>
        )}
      </div>
    </div>
  );
}