import React from 'react';
import { useChat } from '../contexts/ChatContext';
import ChatInterface from '../components/ChatInterface';
import WelcomeScreen from '../components/WelcomeScreen';

const Dashboard = () => {
  const { selectedConversation } = useChat();

  return (
    <div className="h-full flex flex-col">

        <ChatInterface />
    </div>
  );
};

export default Dashboard;

