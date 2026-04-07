import React, { useState, useEffect } from 'react';
import { incidentsAPI, usersAPI, problemsAPI } from '../services/api';
import { useAuth } from '../components/AuthContext';

export default function Incidents() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [users, setUsers] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Low',
    assigned_to: '',
    problem_id: ''
  });

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const [incidentsData, usersData, problemsData] = await Promise.all([
        incidentsAPI.getAll(filters),
        usersAPI.getAll(),
        problemsAPI.getAll()
      ]);
      setIncidents(incidentsData);
      setUsers(usersData);
      setProblems(problemsData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingIncident) {
        await incidentsAPI.update(editingIncident.id, formData);
      } else {
        await incidentsAPI.create(formData);
      }
      setShowModal(false);
      setEditingIncident(null);
      setFormData({ title: '', description: '', priority: 'Low', assigned_to: '', problem_id: '' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (incident) => {
    setEditingIncident(incident);
    setFormData({
      title: incident.title,
      description: incident.description,
      priority: incident.priority,
      assigned_to: incident.assigned_to || '',
      problem_id: incident.problem_id || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this incident?')) {
      try {
        await incidentsAPI.delete(id);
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
    const colors = { Open: 'bg-blue-100 text-blue-800', 'In Progress': 'bg-yellow-100 text-yellow-800', Resolved: 'bg-green-100 text-green-800', Closed: 'bg-gray-100 text-gray-800' };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Incidents</h1>
        <button onClick={() => { setEditingIncident(null); setFormData({ title: '', description: '', priority: 'Low', assigned_to: '', problem_id: '' }); setShowModal(true); }} className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800">
          + New Incident
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-wrap gap-4">
          <input type="text" placeholder="Search..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="px-3 py-2 border rounded flex-1 min-w-48" />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="px-3 py-2 border rounded">
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">Loading...</td></tr>
            ) : incidents.length === 0 ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No incidents found</td></tr>
            ) : incidents.map((incident) => (
              <tr key={incident.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{incident.title}</div>
                  <div className="text-sm text-gray-500 truncate max-w-xs">{incident.description}</div>
                </td>
                <td className="px-6 py-4">
                  <select value={incident.status} onChange={async (e) => { await incidentsAPI.update(incident.id, { status: e.target.value }); loadData(); }} className={`px-2 py-1 rounded text-xs ${getStatusColor(incident.status)}`}>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(incident.priority)}`}>{incident.priority}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{incident.assigned_to_name || 'Unassigned'}</td>
                <td className="px-6 py-4">
                  <button onClick={() => handleEdit(incident)} className="text-blue-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => handleDelete(incident.id)} className="text-red-600 hover:underline">Delete</button>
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
            <h2 className="text-xl font-bold mb-4">{editingIncident ? 'Edit Incident' : 'New Incident'}</h2>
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
                <label className="block text-sm font-medium mb-1">Assign To</label>
                <select value={formData.assigned_to} onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })} className="w-full px-3 py-2 border rounded">
                  <option value="">Unassigned</option>
                  {users.map((u) => (<option key={u.id} value={u.id}>{u.username}</option>))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Link to Problem</label>
                <select value={formData.problem_id} onChange={(e) => setFormData({ ...formData, problem_id: e.target.value })} className="w-full px-3 py-2 border rounded">
                  <option value="">None</option>
                  {problems.map((p) => (<option key={p.id} value={p.id}>{p.title}</option>))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded">{editingIncident ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
