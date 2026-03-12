import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const ConnectionRequestsList = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/requests/${user._id}`, config);
      setRequests(data);
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.token) {
      fetchRequests();
    }
  }, [user]);

  const handleAction = async (requestId, action) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      if (action === 'accept') {
        await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/accept/${requestId}`, {}, config);
      } else {
        await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/reject/${requestId}`, {}, config);
      }
      fetchRequests();
    } catch (error) {
      console.error(`Error ${action}ing request:`, error);
    }
  };

  if (loading) return <div>Loading requests...</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-800">Connection Requests</h2>
        <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2 py-1 rounded-full">{requests.length}</span>
      </div>
      <div className="divide-y divide-gray-50">
        {requests.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No pending requests</div>
        ) : (
          requests.map((request) => (
            <div key={request._id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-3">
                <img 
                  src={request.senderId.profilePicture || `https://ui-avatars.com/api/?name=${request.senderId.name}&background=random`} 
                  alt={request.senderId.name} 
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <h3 className="font-semibold text-gray-800">{request.senderId.name}</h3>
                  <p className="text-xs text-gray-500">{request.senderId.role}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleAction(request._id, 'accept')}
                  className="px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Accept
                </button>
                <button 
                  onClick={() => handleAction(request._id, 'reject')}
                  className="px-3 py-1 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Ignore
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ConnectionRequestsList;
