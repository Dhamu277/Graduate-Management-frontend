import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, Search, MessageSquare, Menu } from 'lucide-react';
import axios from 'axios';
import { io } from 'socket.io-client';

const TopNavbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = React.useState(0);
  const socket = React.useRef(null);

  React.useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat/unread-count`, config);
        setUnreadCount(data.count);
      } catch (error) {
        console.error("Error fetching unread count:", error);
      }
    };

    if (user && user.token) {
      fetchUnreadCount();
      
      socket.current = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
      socket.current.emit('joinUserRoom', user._id);
      
      socket.current.on('newMessageNotification', () => {
        fetchUnreadCount();
      });

      return () => {
        if (socket.current) socket.current.disconnect();
      };
    }
  }, [user]);

  return (
    <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 sticky top-0 z-10 w-full shrink-0">
      
      <div className="flex items-center gap-2 md:gap-4 flex-1">
        <button 
          onClick={toggleSidebar}
          className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-lg md:hidden"
        >
          <Menu size={24} />
        </button>
        <div className="relative w-full max-w-md hidden md:block">
          <input 
            type="text" 
            placeholder="Search alumni, jobs, events..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
          />
          <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
          )}
        </button>
        
        <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors hidden md:flex">
          <MessageSquare size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-1 rounded-full min-w-[15px] h-4 flex items-center justify-center border border-white">
              {unreadCount}
            </span>
          )}
        </button>
        
        <div className="flex items-center gap-2 md:gap-3 ml-2 md:ml-4 pl-2 md:pl-4 border-l border-gray-200">
          <div className="w-8 h-8 md:w-9 md:h-9 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-gray-700 leading-tight">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default TopNavbar;
