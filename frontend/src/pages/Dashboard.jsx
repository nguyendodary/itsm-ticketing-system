import React, { useState, useEffect } from 'react';
import { incidentsAPI } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setError(null);
      const data = await incidentsAPI.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      Critical: 'bg-red-100 text-red-800',
      High: 'bg-orange-100 text-orange-800',
      Medium: 'bg-yellow-100 text-yellow-800',
      Low: 'bg-green-100 text-green-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status) => {
    const colors = {
      Open: 'bg-blue-100 text-blue-800',
      'In Progress': 'bg-yellow-100 text-yellow-800',
      Resolved: 'bg-green-100 text-green-800',
      Closed: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-500 text-sm">Total Incidents</div>
          <div className="text-3xl font-bold text-gray-800">{stats?.total || 0}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-500 text-sm">Open</div>
          <div className="text-3xl font-bold text-blue-600">{stats?.open || 0}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-500 text-sm">In Progress</div>
          <div className="text-3xl font-bold text-yellow-600">{stats?.inProgress || 0}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-500 text-sm">Resolved</div>
          <div className="text-3xl font-bold text-green-600">{stats?.resolved || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Priority */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">By Priority</h2>
          <div className="space-y-3">
            {stats?.byPriority?.map((item) => (
              <div key={item.priority} className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-sm ${getPriorityColor(item.priority)}`}>
                  {item.priority}
                </span>
                <span className="text-xl font-semibold">{item.count}</span>
              </div>
            ))}
            {(!stats?.byPriority || stats.byPriority.length === 0) && (
              <p className="text-gray-500">No incidents yet</p>
            )}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Incidents</h2>
          <div className="space-y-3">
            {stats?.recentIncidents?.map((incident) => (
              <div key={incident.id} className="border-b pb-3 last:border-b-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-800">{incident.title}</span>
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(incident.status)}`}>
                    {incident.status}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  {incident.assigned_to_name ? `Assigned to: ${incident.assigned_to_name}` : 'Unassigned'}
                </div>
              </div>
            ))}
            {(!stats?.recentIncidents || stats.recentIncidents.length === 0) && (
              <p className="text-gray-500">No incidents yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
