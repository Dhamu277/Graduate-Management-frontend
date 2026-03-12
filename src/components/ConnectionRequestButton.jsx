import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ConnectionRequestButton = ({ targetUserId, onStatusChange }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState('none'); // none, pending, accepted, incoming_pending
  const [isLoading, setIsLoading] = useState(false);
  const [requestId, setRequestId] = useState(null);

  const checkConnectionStatus = async () => {
    if (!user || !user.token || user._id === targetUserId) return;

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/status/${targetUserId}`, config);
      
      setStatus(data.status);
      if (data.requestId) setRequestId(data.requestId);
    } catch (error) {
      console.error("Error checking connection status:", error);
    }
  };

  useEffect(() => {
    checkConnectionStatus();
  }, [user, targetUserId]);

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/request`, { receiverId: targetUserId }, config);
      setStatus('pending');
      if (onStatusChange) onStatusChange();
    } catch (error) {
      console.error("Error sending connection request:", error);
      alert(error.response?.data?.message || "Failed to send request");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async () => {
    setIsLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/accept/${requestId}`, {}, config);
      setStatus('accepted');
      if (onStatusChange) onStatusChange();
    } catch (error) {
      console.error("Error accepting request:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || user._id === targetUserId) return null;

  if (status === 'accepted') {
    return (
      <button className="px-4 py-2 bg-green-100 text-green-700 rounded-lg flex items-center space-x-2 font-semibold cursor-default">
        <span>✓ Connected</span>
      </button>
    );
  }

  if (status === 'pending') {
    return (
      <button className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg flex items-center space-x-2 font-semibold cursor-default">
        <span>Request Pending</span>
      </button>
    );
  }

  if (status === 'incoming_pending') {
    return (
      <button 
        onClick={handleAccept}
        disabled={isLoading}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center space-x-2 font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        <span>{isLoading ? 'Accepting...' : 'Accept Request'}</span>
      </button>
    );
  }

  return (
    <button 
      onClick={handleConnect}
      disabled={isLoading}
      className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center space-x-2 font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
    >
      <span>{isLoading ? 'Connecting...' : 'Connect'}</span>
    </button>
  );
};

export default ConnectionRequestButton;
