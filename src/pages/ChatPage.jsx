import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopNavbar from '../components/TopNavbar';
import ChatWindow from '../components/ChatWindow';

const ChatPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const targetUserId = queryParams.get('userId');

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const socket = useRef(null);

  useEffect(() => {
    socket.current = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      withCredentials: true
    });

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat/conversations`, config);
        setConversations(data);
        
        if (targetUserId) {
          const { data: conv } = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat/conversation`, { receiverId: targetUserId }, config);
          setSelectedConversation(conv);
          const { data: updatedData } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat/conversations`, config);
          setConversations(updatedData);
        } else if (data.length > 0 && !selectedConversation) {
          setSelectedConversation(data[0]);
        }
      } catch (error) {
        console.error("Error fetching conversations:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.token) {
      fetchConversations();
    }
  }, [user, targetUserId]);

  useEffect(() => {
    if (socket.current) {
      socket.current.on('newMessageNotification', (data) => {
        // Refresh conversations to update unread counts and last message
        const fetchUpdated = async () => {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const { data: updated } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat/conversations`, config);
          setConversations(updated);
        };
        fetchUpdated();
      });

      socket.current.on('receiveMessage', () => {
        // Also refresh when in a room to update last message etc.
        const fetchUpdated = async () => {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const { data: updated } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat/conversations`, config);
          setConversations(updated);
        };
        fetchUpdated();
      });

      return () => {
        socket.current.off('newMessageNotification');
        socket.current.off('receiveMessage');
      };
    }
  }, [user?.token]);

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
    // Mark as read locally in state until refresh
    setConversations(prev => prev.map(c => c._id === conv._id ? { ...c, unreadCount: 0 } : c));
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNavbar title="Networking Messenger" />
        
        <div className="flex-1 flex overflow-hidden">
          {/* Conversation List */}
          <div className="w-full md:w-80 lg:w-96 bg-white border-r border-gray-200 flex flex-col h-full">
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search messages..." 
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
                <svg className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-gray-500">Loading chats...</div>
              ) : conversations.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-500 text-sm">No conversations yet.</p>
                  <button 
                    onClick={() => navigate('/directory')}
                    className="mt-4 text-blue-600 text-sm font-semibold hover:underline"
                  >
                    Find someone to connect
                  </button>
                </div>
              ) : (
                conversations.map((conv) => {
                  const otherUser = conv.participants.find(p => p._id !== user._id);
                  const isActive = selectedConversation?._id === conv._id;
                  
                  return (
                    <div 
                      key={conv._id}
                      onClick={() => handleSelectConversation(conv)}
                      className={`p-4 flex items-center space-x-3 cursor-pointer border-l-4 transition-all ${
                        isActive ? 'bg-blue-50 border-blue-600' : 'border-transparent hover:bg-gray-50'
                      }`}
                    >
                      <img 
                        src={otherUser?.profilePicture || `https://ui-avatars.com/api/?name=${otherUser?.name}&background=random`} 
                        alt={otherUser?.name} 
                        className="w-12 h-12 rounded-full object-cover shadow-sm"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline">
                          <h4 className={`font-semibold truncate ${isActive ? 'text-blue-700' : (conv.unreadCount > 0 ? 'text-gray-900 font-bold' : 'text-gray-900')}`}>
                            {otherUser?.name}
                          </h4>
                          <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap ml-2">
                             {conv.lastMessage ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
                            {conv.lastMessage?.text || otherUser?.role}
                          </p>
                          {conv.unreadCount > 0 && (
                            <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ml-2">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="hidden md:flex flex-1 flex-col h-full relative">
            {selectedConversation ? (
              <ChatWindow 
                conversation={selectedConversation} 
                socket={socket.current} 
                currentUser={user}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-gray-400">
                <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                  <svg className="h-12 w-12 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="font-medium">Select a conversation to start chatting</p>
                <p className="text-sm">Connect with alumni and students across the network</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
