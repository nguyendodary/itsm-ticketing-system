import React, { useState, useEffect } from 'react';
import { problemsAPI } from '../services/api';

export default function Problems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [viewingProblem, setViewingProblem] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [formData, setFormData] = useState({ title: '', description: '', status: 'Open' });

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const data = await problemsAPI.getAll(filters);
      setProblems(data);
    } catch (err) {
      console.error('Failed to load problems:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProblem) {
        await problemsAPI.update(editingProblem.id, formData);
      } else {
        await problemsAPI.create(formData);
      }
      setShowModal(false);
      setEditingProblem(null);
      setFormData({ title: '', description: '', status: 'Open' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (problem) => {
    setEditingProblem(problem);
    setFormData({ title: problem.title, description: problem.description, status: problem.status });
    setShowModal(true);
  };

  const handleView = async (problem) => {
    try {
      const data = await problemsAPI.getById(problem.id);
      setViewingProblem(data);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this problem?')) {
      try {
        await problemsAPI.delete(id);
        loadData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = { Open: 'bg-blue-100 text-blue-800', 'In Progress': 'bg-yellow-100 text-yellow-800', Resolved: 'bg-green-100 text-green-800', Closed: 'bg-gray-100 text-gray-800' };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Problems</h1>
        <button onClick={() => { setEditingProblem(null); setFormData({ title: '', description: '', status: 'Open' }); setShowModal(true); }} className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800">
          + New Problem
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
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Linked Incidents</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created By</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">Loading...</td></tr>
            ) : problems.length === 0 ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No problems found</td></tr>
            ) : problems.map((problem) => (
              <tr key={problem.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{problem.title}</div>
                  <div className="text-sm text-gray-500 truncate max-w-xs">{problem.description}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(problem.status)}`}>{problem.status}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{problem.incident_count || 0}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{problem.created_by_name || '-'}</td>
                <td className="px-6 py-4">
                  <button onClick={() => handleView(problem)} className="text-blue-600 hover:underline mr-3">View</button>
                  <button onClick={() => handleEdit(problem)} className="text-blue-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => handleDelete(problem.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingProblem ? 'Edit Problem' : 'New Problem'}</h2>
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
                <label className="block text-sm font-medium mb-1">Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full px-3 py-2 border rounded">
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded">{editingProblem ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewingProblem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{viewingProblem.title}</h2>
            <div className="mb-4">
              <span className={`px-2 py-1 rounded text-xs ${getStatusColor(viewingProblem.status)}`}>{viewingProblem.status}</span>
            </div>
            <p className="text-gray-600 mb-4">{viewingProblem.description}</p>
            <h3 className="font-semibold mb-2">Linked Incidents ({viewingProblem.incidents?.length || 0})</h3>
            <div className="max-h-40 overflow-y-auto">
              {viewingProblem.incidents?.map((inc) => (
                <div key={inc.id} className="border-b py-2 text-sm">
                  <span className="font-medium">{inc.title}</span>
                  <span className={`ml-2 px-2 py-1 rounded text-xs ${getStatusColor(inc.status)}`}>{inc.status}</span>
                </div>
              ))}
              {(!viewingProblem.incidents || viewingProblem.incidents.length === 0) && (
                <p className="text-gray-500 text-sm">No linked incidents</p>
              )}
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={() => setViewingProblem(null)} className="px-4 py-2 border rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
