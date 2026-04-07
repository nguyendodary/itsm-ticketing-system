import React, { useState, useEffect } from 'react';
import { changesAPI } from '../services/api';
import { useAuth } from '../components/AuthContext';

export default function Changes() {
  const { user } = useAuth();
  const [changes, setChanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingChange, setEditingChange] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    risk_level: '',
    implementation_plan: ''
  });

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const data = await changesAPI.getAll(filters);
      setChanges(data);
    } catch (err) {
      console.error('Failed to load changes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingChange) {
        await changesAPI.update(editingChange.id, formData);
      } else {
        await changesAPI.create(formData);
      }
      setShowModal(false);
      setEditingChange(null);
      setFormData({ title: '', description: '', priority: 'Medium', risk_level: '', implementation_plan: '' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (change) => {
    setEditingChange(change);
    setFormData({
      title: change.title,
      description: change.description,
      priority: change.priority,
      risk_level: change.risk_level || '',
      implementation_plan: change.implementation_plan || ''
    });
    setShowModal(true);
  };

  const handleApprove = async (id) => {
    try {
      await changesAPI.approve(id);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this change request?')) {
      try {
        await changesAPI.delete(id);
        loadData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const getPriorityColor = (priority) => {
    const colors = { Critical: 'bg-red-100 text-red-800', High: 'bg-orange-100 text-orange-800', Medium: 'bg-yellow-100 text-yellow-800', Low: 'bg-green-100 text-green-800' };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status) => {
    const colors = { pending: 'bg-yellow-100 text-yellow-800', approved: 'bg-green-100 text-green-800', implemented: 'bg-blue-100 text-blue-800', rejected: 'bg-red-100 text-red-800' };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const canApprove = user?.role === 'admin' || user?.role === 'agent';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Change Requests</h1>
        <button onClick={() => { setEditingChange(null); setFormData({ title: '', description: '', priority: 'Medium', risk_level: '', implementation_plan: '' }); setShowModal(true); }} className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800">
          + New Change Request
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-wrap gap-4">
          <input type="text" placeholder="Search..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="px-3 py-2 border rounded flex-1 min-w-48" />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="px-3 py-2 border rounded">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="implemented">Implemented</option>
            <option value="rejected">Rejected</option>
          </select>
          <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })} className="px-3 py-2 border rounded">
            <option value="">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Risk</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">Loading...</td></tr>
            ) : changes.length === 0 ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No change requests found</td></tr>
            ) : changes.map((change) => (
              <tr key={change.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{change.title}</div>
                  <div className="text-sm text-gray-500 truncate max-w-xs">{change.description}</div>
                </td>
                <td className="px-6 py-4">
                  <select value={change.status} onChange={async (e) => { await changesAPI.update(change.id, { status: e.target.value }); loadData(); }} className={`px-2 py-1 rounded text-xs ${getStatusColor(change.status)}`}>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="implemented">Implemented</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(change.priority)}`}>{change.priority}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{change.risk_level || '-'}</td>
                <td className="px-6 py-4">
                  <button onClick={() => handleEdit(change)} className="text-blue-600 hover:underline mr-3">Edit</button>
                  {canApprove && change.status === 'pending' && (
                    <button onClick={() => handleApprove(change.id)} className="text-green-600 hover:underline mr-3">Approve</button>
                  )}
                  <button onClick={() => handleDelete(change.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingChange ? 'Edit Change Request' : 'New Change Request'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Title</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-3 py-2 border rounded" required />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 border rounded" rows="3" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Priority</label>
                <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })} className="w-full px-3 py-2 border rounded">
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Risk Level</label>
                <input type="text" value={formData.risk_level} onChange={(e) => setFormData({ ...formData, risk_level: e.target.value })} className="w-full px-3 py-2 border rounded" placeholder="e.g., Low, Medium, High" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Implementation Plan</label>
                <textarea value={formData.implementation_plan} onChange={(e) => setFormData({ ...formData, implementation_plan: e.target.value })} className="w-full px-3 py-2 border rounded" rows="3" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded">{editingChange ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
