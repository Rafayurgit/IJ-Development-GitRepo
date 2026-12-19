import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import Header from '../components/Header';
import CategoryTabs from '../components/CategoryTabs';
import SearchBar from '../components/SearchBar';
import ToolList from '../components/ToolList';
import Footer from '../components/Footer';

export default function DashboardPage() {
  const [tools, setTools] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiRequest('/api/tools'), apiRequest('/api/categories')])
      .then(([toolRes, catRes]) => {
        setTools(toolRes.tools || []);
        setCategories(catRes.categories || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tools.filter((t) => {
      const catOk = activeCat === 'all' || t.category === activeCat;
      const qOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [tools, activeCat, search]);

  const liveCount = tools.filter((t) => t.status === 'live').length;

  return (
    <main className="shell">
      <Header liveCount={liveCount} />
      <CategoryTabs categories={categories} active={activeCat} onSelect={setActiveCat} />
      <SearchBar value={search} onChange={setSearch} />
      <ToolList
        tools={filtered}
        loading={loading}
        query={search}
        onReset={() => {
          setSearch('');
          setActiveCat('all');
        }}
      />
      <Footer />
    </main>
  );
}