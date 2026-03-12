import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ConnectionsList = () => {
  const { user } = useAuth();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/${user._id}`, config);
        setConnections(data);
      } catch (error) {
        console.error("Error fetching connections:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.token) {
      fetchConnections();
    }
  }, [user]);

  const handleMessage = (userId) => {
    navigate(`/chat?userId=${userId}`);
  };

  if (loading) return <div>Loading connections...</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-800">Your Connections</h2>
        <span className="bg-green-100 text-green-600 text-xs font-bold px-2 py-1 rounded-full">{connections.length}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
        {connections.length === 0 ? (
          <div className="col-span-2 py-8 text-center text-gray-500">No connections yet. Start connecting with others!</div>
        ) : (
          connections.map((conn) => (
            <div key={conn._id} className="p-4 border border-gray-50 rounded-xl flex items-center justify-between hover:bg-gray-50 transition-all group">
              <div className="flex items-center space-x-3">
                <img 
                  src={conn.profilePicture || `https://ui-avatars.com/api/?name=${conn.name}&background=random`} 
                  alt={conn.name} 
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">{conn.name}</h3>
                  <p className="text-xs text-gray-500 font-medium">{conn.role}</p>
                </div>
              </div>
              <button 
                onClick={() => handleMessage(conn._id)}
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
                title="Message"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ConnectionsList;
