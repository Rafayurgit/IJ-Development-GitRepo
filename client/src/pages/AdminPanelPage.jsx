import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import AdminToolTable from '../components/admin/AdminToolTable';
import ToolDrawerForm from '../components/admin/ToolDrawerForm';

export default function AdminPanelPage() {
  const [tools, setTools] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const navigate = useNavigate();

  const loadTools = () => {
    apiRequest('/api/admin/tools').then((res) => setTools(res.tools || []));
  };

  useEffect(() => {
    loadTools();
  }, []);

  const saveTool = async (payload) => {
    if (editing?._id) {
      await apiRequest(`/api/admin/tools/${editing._id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    } else {
      await apiRequest('/api/admin/tools', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    loadTools();
  };

  const toggleVisible = async (tool) => {
    await apiRequest(`/api/admin/tools/${tool._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVisible: !tool.isVisible }),
    });
    loadTools();
  };

  const deleteTool = async (id) => {
    await apiRequest(`/api/admin/tools/${id}`, { method: 'DELETE' });
    loadTools();
  };

  const logout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    navigate('/admin/login', { replace: true });
  };

  return (
    <main className="shell">
      <header className="header">
        <h1 style={{ margin: 0, fontSize: 20 }}>INDIAN JUGAAD / ADMIN</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => { setEditing(null); setDrawerOpen(true); }}>
            + Add Tool
          </button>
          <button className="btn ghost" onClick={logout}>Logout</button>
        </div>
      </header>

      <AdminToolTable
        tools={tools}
        onEdit={(t) => { setEditing(t); setDrawerOpen(true); }}
        onDelete={deleteTool}
        onToggleVisible={toggleVisible}
      />

      {drawerOpen && (
        <ToolDrawerForm
          initial={editing}
          onClose={() => setDrawerOpen(false)}
          onSave={saveTool}
        />
      )}
    </main>
  );
}