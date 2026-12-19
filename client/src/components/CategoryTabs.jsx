export default function CategoryTabs({ categories, active, onSelect }) {
  const tabs = ['all', ...categories];
  return (
    <nav className="tabs" aria-label="Tool categories">
      {tabs.map((cat) => (
        <button
          key={cat}
          type="button"
          className={`tab mono ${active === cat ? 'active' : ''}`}
          onClick={() => onSelect(cat)}
        >
          {cat}
        </button>
      ))}
    </nav>
  );
}