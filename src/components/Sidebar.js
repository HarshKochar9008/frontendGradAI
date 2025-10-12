import React from 'react';
import { Plus, MessageCircle, ChevronLeft } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';

const Sidebar = () => {
  const { conversations, createConversation, selectConversation, selectedConversation } = useChat();

  const handleNewChat = () => {
    createConversation();
  };

  return (
    <div className="sidebar">
      {/* Conversations Header */}
      <div className="conversations-header">
        <div className="conversations-title">
          <span>Conversations</span>
        </div>
        <button
          onClick={handleNewChat}
          className="new-chat-button"
        >
          <Plus className="plus-icon" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Conversations List */}
      <div className="conversations-list">
        {conversations.length === 0 ? (
          <div className="empty-conversations">
            <MessageCircle className="empty-icon" />
            <p className="empty-text">No conversations yet</p>
          </div>
        ) : (
          <div className="conversations-container">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => selectConversation(conversation.id)}
                className={`conversation-item ${
                  selectedConversation?.id === conversation.id ? 'active' : ''
                }`}
              >
                <span className="conversation-title">
                  {conversation.title || 'New Conversation'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;

