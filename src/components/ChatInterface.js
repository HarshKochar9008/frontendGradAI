import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, MessageCircle, Coins } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

const ChatInterface = () => {
  const { selectedConversation, messages, sendMessage, sendingMessage, createConversation } = useChat();
  const user = useSelector((state) => state.auth.user);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Check if user has sufficient credits
  const hasInsufficientCredits = user?.credits < 1; // Minimum 1 credit needed

  const suggestionPrompts = [
    "Explain quantum computing in simple terms",
    "Write a Python function to sort a list", 
    "What are the benefits of meditation?",
    "Help me plan a weekend trip to Paris"
  ];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      setTimeout(() => {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 100);
    }
  }, [messages]);

  // Show typing indicator when sending message
  useEffect(() => {
    if (sendingMessage) {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [sendingMessage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || sendingMessage) return;

    if (hasInsufficientCredits) {
      toast.error('Insufficient credits. Please add more credits to continue chatting.');
      return;
    }

    const message = inputValue.trim();
    setInputValue('');

    try {
      // If no conversation is selected, create a new one
      if (!selectedConversation) {
        await createConversation(message);
      } else {
        await sendMessage(message);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInput = (e) => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  const handleSuggestionClick = async (prompt) => {
    if (hasInsufficientCredits) {
      toast.error('Insufficient credits. Please add more credits to continue chatting.');
      return;
    }
    
    try {
      // Always create a new conversation when clicking suggestions
      await createConversation(prompt);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="chat-container">
      {/* Messages Area */}
      <div className="messages-area" style={{ height: '100%', overflowY: 'auto' }}>
        {messages.length === 0 ? (
          <div className="welcome-screen">
            {/* Header */}
            <div className="welcome-header">
                <img src="/GradAI.png" alt="AI Chat" width={84} height={84} />
              <h1 className="welcome-title">Welcome to GradAI Chat</h1>
              <p className="welcome-subtitle">
                Start a conversation with our AI assistant. Ask questions, get help with tasks, or explore ideas together.
              </p>
            </div>

            {/* Credit Warning */}
            {hasInsufficientCredits && (
              <div className="credit-warning">
                <Coins className="warning-icon" />
                <div className="warning-content">
                  <h3>Insufficient Credits</h3>
                  <p>You need at least 1 credit to send messages. Please add more credits to continue chatting.</p>
                </div>
              </div>
            )}

            {/* Suggestions */}
            <div className="suggestions-grid">
              {suggestionPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(prompt)}
                  className={`suggestion-button ${hasInsufficientCredits ? 'disabled' : ''}`}
                  disabled={hasInsufficientCredits}
                >
                  <MessageCircle className="suggestion-icon" />
                  <span className="suggestion-text">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message-wrapper ${
                  message.message_type === 'user' ? 'user-message' : 'ai-message'
                }`}
              >
                {message.message_type === 'assistant' && (
                  <div className="avatar">
                    <Bot className="avatar-icon" />
                  </div>
                )}
                
                <div className={`message-bubble ${message.message_type}`}>
                  {message.message_type === 'assistant' ? (
                    <div className="message-content markdown-content">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                        components={{
                          // Custom components for better styling
                          p: ({ children }) => <p className="markdown-paragraph">{children}</p>,
                          ul: ({ children }) => <ul className="markdown-list">{children}</ul>,
                          ol: ({ children }) => <ol className="markdown-list">{children}</ol>,
                          li: ({ children }) => <li className="markdown-list-item">{children}</li>,
                          strong: ({ children }) => <strong className="markdown-strong">{children}</strong>,
                          em: ({ children }) => <em className="markdown-em">{children}</em>,
                          code: ({ children, className }) => {
                            const isInline = !className;
                            if (isInline) {
                              return <code className="markdown-inline-code">{children}</code>;
                            }
                            return <code className={className}>{children}</code>;
                          },
                          pre: ({ children }) => <pre className="markdown-pre">{children}</pre>,
                          h1: ({ children }) => <h1 className="markdown-h1">{children}</h1>,
                          h2: ({ children }) => <h2 className="markdown-h2">{children}</h2>,
                          h3: ({ children }) => <h3 className="markdown-h3">{children}</h3>,
                          h4: ({ children }) => <h4 className="markdown-h4">{children}</h4>,
                          h5: ({ children }) => <h5 className="markdown-h5">{children}</h5>,
                          h6: ({ children }) => <h6 className="markdown-h6">{children}</h6>,
                          blockquote: ({ children }) => <blockquote className="markdown-blockquote">{children}</blockquote>,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="message-content">{message.content}</p>
                  )}
                </div>

                {message.message_type === 'user' && (
                  <div className="avatar">
                    <User className="avatar-icon" />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="message-wrapper ai-message">
                <div className="avatar">
                  <Bot className="avatar-icon" />
                </div>
                <div className="message-bubble ai">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="input-area">
        <form onSubmit={handleSubmit} className="input-form">
          <div className="input-container">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleInput}
              placeholder={hasInsufficientCredits ? "Insufficient credits to send messages..." : "Ask me anything..."}
              className="message-input"
              rows={1}
              maxLength={2000}
              disabled={sendingMessage || hasInsufficientCredits}
              style={{ minHeight: 48, maxHeight: 120 }}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || sendingMessage || hasInsufficientCredits}
              className="send-button"
            >
              {sendingMessage ? (
                <div className="spinner"></div>
              ) : (
                <Send className="send-icon" />
              )}
            </button>
          </div>
          <div className="input-footer">
            <span className="input-help">Press Enter to send, Shift+Enter for new line</span>
            <span className="char-count">{inputValue.length}/2000</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;

