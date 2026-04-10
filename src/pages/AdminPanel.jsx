import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { Megaphone, Users, Trash2, Edit, Plus, X } from 'lucide-react';

const AdminPanel = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Announcement Form
  const [annData, setAnnData] = useState({ title: '', description: '', priority: 'Normal', isPinned: false });

  // User Management State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userFormData, setUserFormData] = useState({
    name: '',
    rollNumber: '',
    password: '',
    role: 'Student'
  });

  useEffect(() => {
    if (user.role === 'Management') {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const [usersRes, annRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/users`, config),
        axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/announcements`, config)
      ]);
      setUsers(usersRes.data);
      setAnnouncements(annRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const createAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/announcements`, annData, config);
      setAnnData({ title: '', description: '', priority: 'Normal', isPinned: false });
      fetchAdminData();
      alert("Announcement created!");
    } catch (error) {
      console.error(error);
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/announcements/${id}`, config);
      fetchAdminData();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Error deleting announcement");
    }
  };

  const handleOpenModal = (userToEdit = null) => {
    if (userToEdit) {
      setEditingUser(userToEdit);
      setUserFormData({
        name: userToEdit.name,
        rollNumber: userToEdit.rollNumber,
        password: '', // Leave blank for edit
        role: userToEdit.role
      });
    } else {
      setEditingUser(null);
      setUserFormData({
        name: '',
        rollNumber: '',
        password: '',
        role: 'Student'
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      if (editingUser) {
        // Update user
        await axios.put(`${apiUrl}/api/admin/users/${editingUser._id}`, userFormData, config);
        alert("User updated successfully!");
      } else {
        // Create user
        if (!userFormData.password) {
          alert("Password is required for new users");
          return;
        }
        await axios.post(`${apiUrl}/api/admin/users`, userFormData, config);
        alert("User created successfully!");
      }
      setIsModalOpen(false);
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.message || "Error saving user");
      console.error(error);
    }
  };

  if (user.role !== 'Management') {
    return <div className="p-8 text-center text-red-600 font-bold">Access Denied</div>;
  }

  return (
    <Layout>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Admin Control Panel</h1>
            <p className="text-gray-500 mt-1">Manage users and platform announcements.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Create Announcement */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Megaphone className="text-blue-600"/> Create Announcement
              </h2>
              <form onSubmit={createAnnouncement} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input type="text" required value={annData.title} onChange={e => setAnnData({...annData, title: e.target.value})} className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea required value={annData.description} onChange={e => setAnnData({...annData, description: e.target.value})} rows="3" className="w-full border p-2 rounded-lg"></textarea>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select value={annData.priority} onChange={e => setAnnData({...annData, priority: e.target.value})} className="w-full border p-2 rounded-lg bg-white">
                      <option>Low</option>
                      <option>Normal</option>
                      <option>High</option>
                      <option>Urgent</option>
                    </select>
                  </div>
                  <div className="flex items-center mt-6">
                    <input type="checkbox" id="pinned" checked={annData.isPinned} onChange={e => setAnnData({...annData, isPinned: e.target.checked})} className="mr-2" />
                    <label htmlFor="pinned" className="text-sm font-medium text-gray-700">Pin to Dashboard</label>
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors">Publish Announcement</button>
              </form>
            </div>

            {/* List Announcements */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Recent Announcements</h2>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {announcements.map(ann => (
                  <div key={ann._id} className="p-4 border border-gray-100 rounded-lg bg-gray-50/50">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900">{ann.title}</h3>
                        <div className="flex gap-2">
                          {ann.isPinned && <span className="bg-red-100 text-red-600 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wide">Pinned</span>}
                          {ann.priority === 'Urgent' && <span className="bg-orange-100 text-orange-600 text-[10px] px-2 py-0.5 rounded font-bold uppercase">Urgent</span>}
                        </div>
                      </div>
                      <button 
                        onClick={() => deleteAnnouncement(ann._id)}
                        className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-1.5 rounded-lg transition-colors border border-red-100"
                        title="Delete Announcement"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600">{ann.description}</p>
                    <p className="text-xs text-gray-400 mt-2">By {ann.createdBy?.name} • {new Date(ann.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Users className="text-blue-600"/> Platform Users
              </h2>
              <button 
                onClick={() => handleOpenModal()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <Plus size={18} /> Add New User
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50/80 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Roll No</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map(u => (
                    <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-800">{u.rollNumber}</td>
                      <td className="px-6 py-4 text-gray-700">{u.name}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded text-xs font-bold ${u.role === 'Student' ? 'bg-blue-100 text-blue-700' : u.role === 'Graduate' ? 'bg-purple-100 text-purple-700' : 'bg-red-100 text-red-700'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleOpenModal(u)} className="text-indigo-600 hover:text-indigo-800 p-2"><Edit size={18}/></button>
                          <button className="text-red-500 hover:text-red-700 p-2"><Trash2 size={18}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* User Form Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-800">{editingUser ? 'Edit User' : 'Add New User'}</h2>
                  <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleSaveUser} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input 
                      type="text" 
                      required 
                      value={userFormData.name} 
                      onChange={e => setUserFormData({...userFormData, name: e.target.value})} 
                      className="w-full border p-2.5 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number / ID</label>
                    <input 
                      type="text" 
                      required 
                      value={userFormData.rollNumber} 
                      onChange={e => setUserFormData({...userFormData, rollNumber: e.target.value})} 
                      className="w-full border p-2.5 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="e.g. 2021ALUM01"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {editingUser ? 'New Password (leave blank to keep current)' : 'Password'}
                    </label>
                    <input 
                      type="password" 
                      required={!editingUser}
                      value={userFormData.password} 
                      onChange={e => setUserFormData({...userFormData, password: e.target.value})} 
                      className="w-full border p-2.5 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="Min 6 characters"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">System Role</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Student', 'Graduate', 'Management'].map(role => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setUserFormData({...userFormData, role})}
                          className={`py-2 px-1 rounded-lg text-xs font-bold border transition-all ${userFormData.role === role ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-4 flex gap-3">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                    >
                      {editingUser ? 'Update User' : 'Create User'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

    </Layout>
  );
};

export default AdminPanel;
