import React, { useState, useEffect } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';

const WelcomeScreen = () => {
  const [inputValue, setInputValue] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const { createConversation } = useChat();

  const allQuestions = [
    "Explain quantum computing in simple terms",
    "Write a Python function to sort a list", 
    "What are the benefits of meditation?",
    "Help me plan a weekend trip to Paris",
    "How does machine learning work?",
    "Create a recipe for homemade pizza",
    "What are the latest trends in AI?",
    "Explain the basics of investing",
    "How to improve productivity at work?",
    "What are the health benefits of exercise?",
    "Design a simple website layout",
    "How does climate change affect the planet?",
    "Write a short story about time travel",
    "What are the principles of good design?",
    "How to learn a new language effectively?",
    "Explain the solar system to a child",
    "What are the benefits of renewable energy?",
    "How to start a successful business?",
    "What is the history of the internet?",
    "How to maintain good mental health?"
  ];

  // Rotate questions every 5 seconds with smooth transition
  useEffect(() => {
    console.log('Starting question rotation timer - 5 second intervals');
    
    const interval = setInterval(() => {
      console.log('Timer triggered - starting transition');
      setIsTransitioning(true);
      
      // After fade out, change the question
      setTimeout(() => {
        setCurrentQuestionIndex((prevIndex) => {
          const nextIndex = (prevIndex + 4) % allQuestions.length; // Move by 4 to show next set
          console.log('🔄 ROTATING QUESTIONS:');
          console.log('  Previous index:', prevIndex);
          console.log('  Next index:', nextIndex);
          console.log('  Previous questions:', getCurrentQuestions());
          
          // Calculate next questions for logging
          const nextQuestions = [];
          for (let i = 0; i < 4; i++) {
            const index = (nextIndex + i) % allQuestions.length;
            nextQuestions.push(allQuestions[index]);
          }
          console.log('  Next questions:', nextQuestions);
          
          return nextIndex;
        });
        
        // Fade back in
        setTimeout(() => {
          setIsTransitioning(false);
          setProgress(0); // Reset progress
          console.log('Transition complete - questions should be visible');
        }, 150);
      }, 300);
    }, 5000); // 5 seconds

    return () => {
      console.log('Clearing question rotation timer');
      clearInterval(interval);
    };
  }, []); // Empty dependency array since allQuestions is constant

  // Update progress bar
  useEffect(() => {
    const progressInterval = setInterval(() => {
      if (!isTransitioning) {
        setProgress((prev) => {
          const newProgress = prev + (100 / 5000) * 100; // 5000ms total
          return newProgress >= 100 ? 0 : newProgress;
        });
      }
    }, 100); // Update every 100ms

    return () => clearInterval(progressInterval);
  }, [isTransitioning]);

  // Get current set of 4 questions starting from currentQuestionIndex
  const getCurrentQuestions = () => {
    const questions = [];
    for (let i = 0; i < 4; i++) {
      const index = (currentQuestionIndex + i) % allQuestions.length;
      questions.push(allQuestions[index]);
    }
    console.log('📋 getCurrentQuestions called:', {
      currentQuestionIndex,
      questions,
      allQuestionsLength: allQuestions.length
    });
    return questions;
  };

  const suggestionPrompts = getCurrentQuestions();

  // Log initial state and when questions change
  useEffect(() => {
    console.log('🚀 WelcomeScreen mounted/updated:', {
      currentQuestionIndex,
      suggestionPrompts,
      isTransitioning,
      progress
    });
  }, [currentQuestionIndex, suggestionPrompts, isTransitioning, progress]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    try {
      await createConversation(inputValue.trim());
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  };

  const handleSuggestionClick = async (prompt) => {
    try {
      await createConversation(prompt);
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-gray-50 min-h-full">
      {/* Header */}
      <div className="text-center mb-12 max-w-2xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700">
          <MessageCircle className="h-7 w-7" />
        </div>
        <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 mb-3 tracking-tight">
          Welcome to GradAI Chat
        </h1>
        <p className="text-base md:text-lg text-gray-600 leading-relaxed">
          Start a conversation, ask questions, or explore ideas.
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Questions rotate every 5 seconds • Set {Math.floor(currentQuestionIndex / 4) + 1} of {Math.ceil(allQuestions.length / 4)} • Showing questions {currentQuestionIndex + 1}-{Math.min(currentQuestionIndex + 4, allQuestions.length)}
        </p>
        {/* Debug button - remove in production */}
        <button 
          onClick={() => {
            console.log('🧪 Manual rotation test triggered');
            setIsTransitioning(true);
            setTimeout(() => {
              setCurrentQuestionIndex((prevIndex) => {
                const nextIndex = (prevIndex + 4) % allQuestions.length;
                console.log('Manual rotation: prev', prevIndex, 'next', nextIndex);
                return nextIndex;
              });
              setTimeout(() => setIsTransitioning(false), 150);
            }, 300);
          }}
          className="mt-2 px-3 py-1 text-xs bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
        >
          Test Rotation (Debug)
        </button>
        {/* Progress bar for question rotation */}
        <div className="w-full max-w-md mx-auto mt-4">
          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-100 ease-linear"
              style={{
                width: isTransitioning ? '100%' : `${progress}%`,
                transition: isTransitioning ? 'width 0.3s ease-out' : 'width 0.1s linear'
              }}
            />
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-12 w-full max-w-5xl">
        {suggestionPrompts.map((prompt, index) => (
          <button
            key={`${currentQuestionIndex}-${index}`}
            onClick={() => handleSuggestionClick(prompt)}
            className={`w-full text-left rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 hover:bg-gray-100 transform hover:scale-105 transition-all duration-500 ease-in-out ${
              isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}
            style={{
              transitionDelay: `${index * 100}ms`
            }}
          >
            <div className="transition-all duration-300 ease-in-out">
              {prompt}
            </div>
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="w-full max-w-3xl">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative rounded-xl border border-gray-200 bg-white">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              className="w-full rounded-xl bg-transparent px-4 py-4 pr-14 text-base placeholder-gray-500 focus:outline-none"
              maxLength={2000}
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-gray-900 px-3 py-2 text-white hover:bg-black disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
            <span>Press Enter to send, Shift+Enter for new line</span>
            <span className="font-mono">{inputValue.length}/2000</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WelcomeScreen;

