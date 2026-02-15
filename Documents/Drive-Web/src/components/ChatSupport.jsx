'use client';

import { useState, useRef, useEffect } from 'react';

// FAQ responses for automated support
const FAQ_RESPONSES = {
  'გაკვეთილი': 'გაკვეთილის დასაჯავშნად გადადით "გეგმები" განყოფილებაში და აირჩიეთ სასურველი ინსტრუქტორი.',
  'გადახდა': 'გადახდა შესაძლებელია ბარათით ან BOG Pay-ით. გადახდის შემდეგ მიიღებთ დადასტურებას.',
  'გაუქმება': 'გაკვეთილის გაუქმება შესაძლებელია 24 საათით ადრე. გადადით "გეგმები" განყოფილებაში.',
  'ინსტრუქტორი': 'ინსტრუქტორის შესაცვლელად დაუკავშირდით მხარდაჭერას ან დაჯავშნეთ ახალი გაკვეთილი სხვა ინსტრუქტორთან.',
  'ფასი': 'გაკვეთილის ფასი დამოკიდებულია ინსტრუქტორზე და გაკვეთილის ტიპზე. საშუალო ფასია 40-50 ლარი.',
  'default': 'გმადლობთ შეკითხვისთვის! ჩვენი ოპერატორი მალე დაგიკავშირდებათ. სამუშაო საათები: 09:00 - 18:00'
};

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
      text: 'გამარჯობა! 👋 მე ვარ Drive-ის ვირტუალური ასისტენტი. როგორ შემიძლია დაგეხმაროთ?',
      time: new Date().toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const findResponse = (text) => {
    const lowerText = text.toLowerCase();
    for (const [keyword, response] of Object.entries(FAQ_RESPONSES)) {
      if (keyword !== 'default' && lowerText.includes(keyword)) {
        return response;
      }
    }
    return FAQ_RESPONSES.default;
  };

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
    setIsTyping(true);

    // Simulate bot response delay
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        type: 'bot',
        text: findResponse(userMessage.text),
        time: new Date().toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: 'გაკვეთილის ჯავშანი', query: 'როგორ დავჯავშნო გაკვეთილი?' },
    { label: 'გადახდის მეთოდები', query: 'რა გადახდის მეთოდები გაქვთ?' },
    { label: 'გაუქმების პოლიტიკა', query: 'როგორ გავაუქმო გაკვეთილი?' },
  ];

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

            {isTyping && (
              <div className="chat-support-message is-bot is-typing">
                <div className="chat-support-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {messages.length <= 2 && (
            <div className="chat-support-quick-actions">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setInputValue(action.query);
                    setTimeout(() => handleSend(), 100);
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}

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
