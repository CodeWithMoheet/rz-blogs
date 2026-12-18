'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';

// const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook-test/424599e5-763d-4936-a5d1-284aa50d8243';
const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook/424599e5-763d-4936-a5d1-284aa50d8243';

export default function SimpleChatbot() {
  const { data: session, status } = useSession();

  const [isOpen, setIsOpen] = useState(false);
  // const [messages, setMessages] = useState<{ sender: string; text: string; timestamp: string }[]>([]);
  const [messages, setMessages] = useState([
  {
    sender: 'bot',
    text: "👋 Hi! I’m your AI Assistant.\n Send your blog pitch with: Title, Description, Category, Image URL, and Pitch ",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string>('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('sessionId');
    const generated = stored || crypto.randomUUID();
    if (!stored) localStorage.setItem('sessionId', generated);
    setSessionId(generated);
  }, []);

  useEffect(() => {
    const chatDiv = document.getElementById('chat-container');
    if (chatDiv) chatDiv.scrollTop = chatDiv.scrollHeight;
  }, [messages]);

const sendMessage = async () => {
  const userMessage = input.trim();
  if (!userMessage) return;

  // Only send if authenticated and have user info
  if (!session?.user?.name || !session?.user?.image) {
    alert('Please login with GitHub to use the chatbot.');
    return;
  }

  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  setMessages((prev) => [...prev, { sender: 'user', text: userMessage, timestamp }]);
  setInput('');
  setIsTyping(true);

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userMessage,
        sessionId,
        userName: session.user.name,    // <-- From GitHub OAuth session
        userAvatar: session.user.image, // <-- From GitHub OAuth session
      }),
    });

    let botReply = 'Bot did not respond.';

    // Try to parse as JSON, if fails fallback to text
    const text = await response.text();
    try {
      const data = JSON.parse(text);
      botReply = data.output ?? data.text ?? data.message ?? text ?? 'Bot did not respond.';
    } catch (e) {
      // Not JSON, just use text as reply
      botReply = text ?? 'Bot did not respond.';
    }

    setMessages((prev) => [
      ...prev,
      { sender: 'bot', text: botReply, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
  } catch (err) {
    console.error('Bot error:', err);
    setMessages((prev) => [...prev, { sender: 'bot', text: 'Error contacting bot.', timestamp }]);
  } finally {
    setIsTyping(false);
  }
};

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-6 z-50 bg-white rounded-full shadow-xl p-2"
        >
          <Image
            src="/chatbot.png"
            alt="Chatbot Icon"
            width={50}
            height={50}
            className="rounded-full"
          />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 w-[360px] max-w-[90%] bg-white rounded-xl shadow-lg flex flex-col z-50 border border-gray-300">
          {/* Header */}
          <div className="bg-[#3F51B5] text-white flex items-center justify-between px-4 py-2 rounded-t-xl">
            <div className="flex items-center gap-2">
              <Image src="/chatbot.png" alt="Robo" width={24} height={24} />
              <span className="font-semibold text-sm">AI Assistant</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white text-lg font-bold hover:opacity-80"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div
            id="chat-container"
            className="flex-1 overflow-y-auto p-3 max-h-[500px] h-80 bg-gray-50 space-y-3 scrollbar-thin scrollbar-thumb-rounded-lg scrollbar-thumb-[#B39DDB] scrollbar-track-[#F3EFFF]"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`relative text-sm whitespace-pre-wrap max-w-[90%] px-4 py-2 rounded-xl ${
                  msg.sender === 'user'
                    ? 'ml-auto bg-gray-200 text-gray-800 rounded-br-none'
                    : 'bg-[#3F51B5]  text-white rounded-bl-none'
                }`}
              >
                <p>{msg.text}</p>
                <div className="text-[8px]  text-right opacity-60">{msg.timestamp}</div>
              </div>
            ))}
            {isTyping && (
              <div className="text-xs italic text-gray-500">Hold on... the assistant is thinking 🤔</div>
            )}
          </div>

          {/* Input */}
          <div className="border-t px-3 py-2 bg-white">
            <div className="flex gap-2">
              <input
                className="flex-1 border rounded-full px-4 py-2 text-sm whitespace-pre-wrap focus:outline-none"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type your message here..."
                disabled={status !== 'authenticated'}
              />
              <button
                onClick={sendMessage}
                className="bg-black hover:bg-indigo-700 text-white px-4 py-2 rounded-full text-sm"
                disabled={status !== 'authenticated'}
              >
                Send
              </button>
            </div>
            {status !== 'authenticated' && (
              <div className="text-xs text-red-500 mt-2">Please sign in with GitHub to chat.</div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
