'use client';

import { useState, useRef, useEffect } from 'react';

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ChatSupport() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: 'გამარჯობა! 👋 მოგესალმებათ Drive-ის მხარდაჭერის გუნდი. როგორ შეგვიძლია დაგეხმაროთ?',
      time: new Date().toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputValue,
      time: new Date().toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Chat Button */}
      <button
        className="chat-support-button"
        onClick={() => setIsOpen(true)}
        aria-label="მხარდაჭერა"
        style={{ display: isOpen ? 'none' : 'flex' }}
      >
        <ChatIcon />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-support-window">
          <div className="chat-support-header">
            <div className="chat-support-header-info">
              <div className="chat-support-avatar">
                <span>D</span>
              </div>
              <div>
                <h3>Drive მხარდაჭერა</h3>
                <p>ჩვეულებრივ ვპასუხობთ რამდენიმე წუთში</p>
              </div>
            </div>
            <button
              className="chat-support-close"
              onClick={() => setIsOpen(false)}
              aria-label="დახურვა"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="chat-support-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`chat-support-message ${message.type === 'user' ? 'is-user' : 'is-bot'}`}
              >
                <p>{message.text}</p>
                <span className="chat-support-time">{message.time}</span>
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>

          <div className="chat-support-input">
            <input
              type="text"
              placeholder="დაწერეთ შეტყობინება..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              aria-label="გაგზავნა"
            >
              <SendIcon />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
