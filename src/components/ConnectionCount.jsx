import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ConnectionCount = ({ userId }) => {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const config = user?.token ? { headers: { Authorization: `Bearer ${user.token}` } } : {};
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/connections/count/${userId}`, config);
        setCount(data.count);
      } catch (error) {
        console.error("Error fetching connection count:", error);
      }
    };

    if (userId) {
      fetchCount();
    }
  }, [userId, user?.token]);

  return (
    <div className="flex items-center space-x-1 text-gray-600 font-medium">
      <span className="text-xl">👥</span>
      <span>{count} {count === 1 ? 'Connection' : 'Connections'}</span>
    </div>
  );
};

export default ConnectionCount;
