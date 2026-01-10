import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';
import { RoleSelector } from './components/RoleSelector';
import { ChatInterface } from './components/ChatInterface';
import { DebriefModal } from './components/DebriefModal';
import type { Message, Session } from './types';

const SOCKET_URL = 'http://localhost:3000';

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isFinished, setIsFinished] = useState(false)

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);
    
    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on('message_update', (updatedHistory: Message[]) => {
      setSession(prev => prev ? { ...prev, history: updatedHistory } : null);
    });

    return () => {
      socket.off('message_update');
    };
  }, [socket]);

  const startSession = async (role: string) => {
    try {
      const res = await axios.post(`${SOCKET_URL}/api/session`, { role });
      setSession(res.data);
      setIsFinished(false);
      socket?.emit('join_session', res.data._id);
    } catch (err) {
      console.error('Failed to start session', err);
    }
  };

  const sendMessage = (content: string) => {
    if (!socket || !session) return;
    socket.emit('send_message', { sessionId: session._id, content });
  };

  if (!session && !isFinished) {
    return <RoleSelector onStart={startSession} />;
  }

  if (isFinished && session) {
    return (
      <DebriefModal 
        messages={session.history} 
        onRestart={() => {
            setSession(null);
            setIsFinished(false);
        }} 
      />
    );
  }

  return (
    <ChatInterface
      messages={session?.history || []}
      onSendMessage={sendMessage}
      onEndSession={() => setIsFinished(true)}
    />
  );
}

export default App
