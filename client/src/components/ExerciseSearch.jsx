import { useState, useEffect, useRef } from 'react';
import { getExercises } from '../api/exercises';
import { muscleGroupColor } from '../utils/formatters';
import LoadingSpinner from './LoadingSpinner';

export default function ExerciseSearch({ onSelect, exclude = [] }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); setOpen(false); return; }
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await getExercises({ search: query });
        setResults(res.data.filter((e) => !exclude.includes(e.id)));
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const handleSelect = (ex) => {
    onSelect(ex);
    setQuery('');
    setOpen(false);
    setResults([]);
  };

  return (
    <div className="relative" ref={ref}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search exercises…"
          className="w-full bg-dark-700 border border-dark-600 text-white placeholder-dark-400 rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:border-brand-500 transition-colors text-sm"
        />
        {loading ? (
          <LoadingSpinner size="sm" className="absolute right-3 top-3" />
        ) : (
          <SearchIcon className="absolute right-3 top-3 w-4 h-4 text-dark-400" />
        )}
      </div>

      {open && results.length > 0 && (
        <ul className="absolute z-50 top-full mt-1 w-full bg-dark-800 border border-dark-600 rounded-lg shadow-xl overflow-hidden max-h-60 overflow-y-auto">
          {results.map((ex) => (
            <li key={ex.id}>
              <button
                type="button"
                onClick={() => handleSelect(ex)}
                className="w-full text-left px-4 py-3 hover:bg-dark-700 transition-colors flex items-center justify-between"
              >
                <span className="text-white text-sm">{ex.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${muscleGroupColor(ex.muscleGroup)}`}>
                  {ex.muscleGroup}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && !loading && query && results.length === 0 && (
        <div className="absolute z-50 top-full mt-1 w-full bg-dark-800 border border-dark-600 rounded-lg shadow-xl px-4 py-3">
          <p className="text-dark-400 text-sm">No exercises found for "{query}"</p>
        </div>
      )}
    </div>
  );
}

function SearchIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}
