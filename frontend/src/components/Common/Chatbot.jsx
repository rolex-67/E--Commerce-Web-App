import React, { useState, useRef, useEffect } from "react";
import { HiChatBubbleLeftRight, HiXMark, HiPaperAirplane } from "react-icons/hi2";

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! How can I help you today?", isBot: true }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef(null);

  const predefinedAnswers = {
    "shipping": "We offer standard shipping (3-5 days) and express shipping (1-2 days). Orders over ₹4999 ship free!",
    "return": "We accept returns within 30 days of purchase. Items must be unworn and in original packaging.",
    "order": "You can track your order by logging into your account and visiting the 'My Orders' section.",
    "contact": "You can reach our support team at support@eshop.com or call us at 1-800-ESHOP.",
    "hello": "Hello! Ask me about shipping, returns, tracking an order, or contacting support.",
    "hi": "Hi there! How can I assist you?",
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const toggleChat = () => setIsOpen(!isOpen);

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!inputMessage.trim()) return;

    // Add user message
    const newMessages = [...messages, { text: inputMessage, isBot: false }];
    setMessages(newMessages);
    const userText = inputMessage.toLowerCase();
    setInputMessage("");

    // Simulate thinking delay
    setTimeout(() => {
      let botResponse = "I'm sorry, I don't understand. You can ask me about shipping, returns, your order, or how to contact us.";
      
      // Simple keyword matching
      for (const keyword in predefinedAnswers) {
        if (userText.includes(keyword)) {
          botResponse = predefinedAnswers[keyword];
          break;
        }
      }

      setMessages((prev) => [...prev, { text: botResponse, isBot: true }]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Bubble Button */}
      {!isOpen && (
        <button
          onClick={toggleChat}
          className="bg-black text-white p-4 rounded-full shadow-lg hover:bg-gray-800 transition-all transform hover:scale-105 flex items-center justify-center"
        >
          <HiChatBubbleLeftRight className="w-6 h-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white rounded-lg shadow-2xl w-80 sm:w-96 overflow-hidden flex flex-col border border-gray-200" style={{ height: "450px" }}>
          {/* Header */}
          <div className="bg-black text-white p-4 flex justify-between items-center">
            <h3 className="font-semibold flex items-center gap-2">
              <HiChatBubbleLeftRight className="w-5 h-5" />
              E-Shop Assistant
            </h3>
            <button onClick={toggleChat} className="text-gray-300 hover:text-white transition">
              <HiXMark className="w-6 h-6" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.isBot ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.isBot ? "bg-white text-gray-800 border border-gray-200 rounded-tl-none" : "bg-black text-white rounded-tr-none"}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-200">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 p-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-black"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim()}
                className="bg-black text-white p-2 rounded-md hover:bg-gray-800 disabled:opacity-50 transition"
              >
                <HiPaperAirplane className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
