import { useEffect, useState } from 'react';
import { useSocket } from '../hooks/useSocket.js';
import { useAuthStore } from '../store/auth.js';
import api from '../utils/api.js';

export default function MessagesPage() {
  const socket = useSocket();
  const me = useAuthStore((s) => s.user);
  const [peerId, setPeerId] = useState('');
  const [chatId, setChatId] = useState('');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!peerId) return;
    const cid = [me._id, peerId].sort().join(':');
    setChatId(cid);
    api.get(`/messages/${cid}`).then(({ data }) => setMessages(data));
  }, [peerId]);

  useEffect(() => {
    function onNewMessage({ message }) {
      if (message.chatId === chatId) setMessages((prev) => [...prev, message]);
    }
    socket.on('message:new', onNewMessage);
    return () => socket.off('message:new', onNewMessage);
  }, [socket, chatId]);

  function send() {
    if (!text.trim() || !peerId) return;
    socket.emit('message:send', { chatId, toUserId: peerId, text }, (resp) => {
      if (resp?.ok) setMessages((prev) => [...prev, resp.message]);
      setText('');
    });
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-3">
      <div className="bg-white dark:bg-zinc-800 rounded p-3 flex gap-2">
        <input className="flex-1 px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="Peer user id" value={peerId} onChange={(e)=>setPeerId(e.target.value)} />
        <button className="px-3 py-2 rounded bg-zinc-200 dark:bg-zinc-700" onClick={()=>setPeerId(peerId)}>Open</button>
      </div>
      <div className="bg-white dark:bg-zinc-800 rounded p-3 h-[60vh] overflow-auto space-y-2">
        {messages.map((m) => (
          <div key={m._id} className={`max-w-[70%] px-3 py-2 rounded ${m.senderId===me._id ? 'bg-blue-600 text-white ml-auto' : 'bg-zinc-200 dark:bg-zinc-700'}`}>{m.text}</div>
        ))}
      </div>
      <div className="flex gap-2">
        <input className="flex-1 px-3 py-2 rounded bg-zinc-100 dark:bg-zinc-700" placeholder="Type a message" value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={(e)=> e.key==='Enter' && send()} />
        <button onClick={send} className="px-3 py-2 rounded bg-blue-600 text-white">Send</button>
      </div>
    </div>
  );
}