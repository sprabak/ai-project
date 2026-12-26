import React, { useState, useEffect, useRef } from "react";
import {
  Bot, Plus, MessageSquare, Settings, Search, Send, Sparkles, User, Menu, X,
  Paperclip, Trash2, PanelLeftClose, Copy, Check, Zap, Code, Brain, Image
} from "lucide-react";
import "./animations.css";
import ChristmasEffects from "./ChristmasEffects";

const API_URL = "http://127.0.0.1:5000";
const STORAGE_KEY = "nexus_ai_chats";

const suggestions = [
  {
    icon: Code,
    title: "Write Code",
    description: "Generate clean code",
    prompt: "Help me write a React component."
  },
  {
    icon: Brain,
    title: "Learn Anything",
    description: "Understand complex topics",
    prompt: "Explain artificial intelligence in simple terms."
  },
  {
    icon: Zap,
    title: "Build Projects",
    description: "Create amazing applications",
    prompt: "Give me a full-stack project idea."
  },
  {
    icon: Image,
    title: "Get Creative",
    description: "Explore new ideas",
    prompt: "Give me some creative website design ideas."
  }
];

function createChat() {
  return {
    id: crypto.randomUUID(),
    title: "New Chat",
    messages: [],
    updatedAt: Date.now()
  };
}

function loadChats() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function App() {
  const [chats, setChats] = useState(loadChats);
  const [activeId, setActiveId] = useState(() => loadChats()[0]?.id || null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(null);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const activeChat = chats.find(chat => chat.id === activeId);
  const messages = activeChat?.messages || [];

  // Save chats automatically
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  const newChat = () => {
    const chat = createChat();
    setChats(prev => [chat, ...prev]);
    setActiveId(chat.id);
    setMessage("");
  };

  const updateChat = (id, callback) => {
    setChats(prev =>
      prev
        .map(chat =>
          chat.id === id
            ? { ...callback(chat), updatedAt: Date.now() }
            : chat
        )
        .sort((a, b) => b.updatedAt - a.updatedAt)
    );
  };

  const addReply = (id, content) => {
    updateChat(id, old => ({
      ...old,
      messages: [...old.messages, { role: "assistant", content }]
    }));
  };

  // Send message to Flask
  const sendMessage = async (text = message) => {
    const userMessage = text.trim();
    if (!userMessage || loading) return;

    let chat = chats.find(item => item.id === activeId);

    // Create and save a chat if none exists
    if (!chat) {
      chat = createChat();
      const created = chat;
      setChats(prev => [created, ...prev]);
      setActiveId(created.id);
    }

    const chatId = chat.id;
    const updatedMessages = [
      ...chat.messages,
      { role: "user", content: userMessage }
    ];
    const title =
      chat.messages.length === 0 ? userMessage.slice(0, 35) : chat.title;

    updateChat(chatId, old => ({ ...old, title, messages: updatedMessages }));
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI server error");
      }

      addReply(chatId, data.reply);
    } catch (error) {
      addReply(chatId, "⚠️ " + error.message);
    } finally {
      setLoading(false);
      // wait until the textarea is enabled again
      setTimeout(() => textareaRef.current?.focus(), 0);
    }
  };

  const deleteChat = (id) => {
    const remaining = chats.filter(chat => chat.id !== id);
    setChats(remaining);
    if (activeId === id) {
      setActiveId(remaining[0]?.id || null);
    }
  };

  const copyMessage = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      alert("Unable to copy message");
    }
  };

  // Enter to send
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const filteredChats = chats.filter(chat =>
    chat.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="nexus-app">
      <ChristmasEffects />

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebar ? "sidebar-open" : "sidebar-closed"}`}>
        <div className="brand">
          <div className="brand-icon">
            <Bot size={28}/>
          </div>
          <h2>Praba AI</h2>
          <button className="mobile-close" onClick={() => setSidebar(false)}>
            <X/>
          </button>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus size={22}/>
          <span>New Chat</span>
        </button>

        <div className="sidebar-search">
          <Search size={17}/>
          <input
            placeholder="Search chats..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="history-title">RECENT CHATS</div>

        <div className="chat-history">
          {filteredChats.map(chat => (
            <div
              key={chat.id}
              className={`history-item ${activeId === chat.id ? "active" : ""}`}
            >
              <button
                className="history-select"
                onClick={() => setActiveId(chat.id)}
              >
                <MessageSquare size={18}/>
                <span>{chat.title}</span>
              </button>
              <button
                className="delete-chat"
                title="Delete chat"
                onClick={() => deleteChat(chat.id)}
              >
                <Trash2 size={15}/>
              </button>
            </div>
          ))}

          {filteredChats.length === 0 && (
            <p className="empty-history">No conversations found</p>
          )}
        </div>

        <div className="sidebar-bottom">
          <button className="settings-btn">
            <Settings size={20}/>
            Settings
          </button>

          <div className="account">
            <div className="account-icon">
              <User size={21}/>
            </div>
            <div>
              <h4>My Account</h4>
              <p>Free Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {sidebar && (
        <div className="sidebar-overlay" onClick={() => setSidebar(false)}/>
      )}

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-btn" onClick={() => setSidebar(!sidebar)}>
              {sidebar ? <PanelLeftClose size={23}/> : <Menu size={23}/>}
            </button>
            <h3>AI Assistant</h3>
            <span className="online-badge">
              <span className="online-dot"/>
              Online
            </span>
          </div>

          <button
            className="top-search"
            onClick={() => {
              setSidebar(true);
              setSearch("");
            }}
          >
            <Search size={23}/>
          </button>
        </header>

        {/* CHAT BODY */}
        <section className="chat-body">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">
                <Sparkles size={35}/>
              </div>

              <h1>Hello, <span>Welcome!</span></h1>

              <p>
                Your intelligent AI assistant is ready.
                <br/>
                What would you like to explore today?
              </p>

              <div className="suggestion-grid">
                {suggestions.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      className="suggestion-card"
                      key={item.title}
                      onClick={() => sendMessage(item.prompt)}
                    >
                      <Icon size={23}/>
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="messages-container">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`message-row ${msg.role === "user" ? "user-row" : "ai-row"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="message-avatar">
                      <Bot size={21}/>
                    </div>
                  )}

                  <div className="message-content">
                    <div
                      className={`message-bubble ${msg.role === "user" ? "user-bubble" : "ai-bubble"}`}
                    >
                      {msg.content}
                    </div>

                    {msg.role === "assistant" && (
                      <div className="message-actions">
                        <button
                          onClick={() => copyMessage(msg.content, index)}
                          title="Copy response"
                        >
                          {copied === index ? <Check size={15}/> : <Copy size={15}/>}
                        </button>
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="user-avatar">
                      <User size={19}/>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="message-row ai-row">
                  <div className="message-avatar">
                    <Bot size={21}/>
                  </div>
                  <div className="typing-bubble">
                    <span/>
                    <span/>
                    <span/>
                  </div>
                </div>
              )}

              <div ref={bottomRef}/>
            </div>
          )}
        </section>

        {/* INPUT AREA */}
        <footer className="input-footer">
          <div className="input-container">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              rows={2}
              disabled={loading}
            />

            <div className="input-toolbar">
              <div className="toolbar-left">
                <button
                  title="Attachment feature coming soon"
                  type="button"
                  className="attachment-btn"
                >
                  <Paperclip size={21}/>
                </button>
              </div>

              <button
                className="send-btn"
                onClick={() => sendMessage()}
                disabled={!message.trim() || loading}
                title="Send message"
              >
                {loading ? <span className="send-loader"/> : <Send size={21}/>}
              </button>
            </div>
          </div>

          <p className="disclaimer">
            Praba AI can make mistakes. Please verify important information.
          </p>
        </footer>
      </main>
    </div>
  );
}