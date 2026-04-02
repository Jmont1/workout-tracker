import { useState, useEffect } from 'react';
import { getExercises, createExercise } from '../api/exercises';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { muscleGroupColor } from '../utils/formatters';
import toast from 'react-hot-toast';

const MUSCLE_GROUPS = ['all', 'chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'other'];

export default function ExerciseLibrary() {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', muscleGroup: 'chest', equipmentType: '' });
  const [adding, setAdding] = useState(false);

  const fetchExercises = async (params = {}) => {
    setLoading(true);
    try {
      const res = await getExercises(params);
      setExercises(res.data);
    } catch {
      toast.error('Failed to load exercises');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExercises();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = {};
      if (search) params.search = search;
      if (muscleFilter !== 'all') params.muscleGroup = muscleFilter;
      fetchExercises(params);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, muscleFilter]);

  const handleAddExercise = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.equipmentType.trim()) {
      toast.error('Name and equipment type are required');
      return;
    }
    setAdding(true);
    try {
      await createExercise(addForm);
      toast.success(`${addForm.name} added to library`);
      setAddForm({ name: '', muscleGroup: 'chest', equipmentType: '' });
      setShowAddForm(false);
      fetchExercises();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add exercise');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Exercise Library</h1>
          {!loading && <p className="text-dark-400 text-sm mt-1">{exercises.length} exercises</p>}
        </div>
        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="bg-brand-500 hover:bg-brand-600 text-white font-semibold px-4 py-2 rounded-xl transition-colors text-sm flex items-center gap-2"
        >
          <PlusIcon className="w-4 h-4" />
          Add Exercise
        </button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <form onSubmit={handleAddExercise} className="bg-dark-800 border border-brand-500/30 rounded-xl p-5 mb-6 space-y-4 animate-slide-up">
          <h2 className="text-sm font-semibold text-white">New Exercise</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              placeholder="Exercise name"
              className="bg-dark-700 border border-dark-600 text-white placeholder-dark-500 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-500 transition-colors text-sm"
            />
            <select
              value={addForm.muscleGroup}
              onChange={(e) => setAddForm({ ...addForm, muscleGroup: e.target.value })}
              className="bg-dark-700 border border-dark-600 text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-brand-500 transition-colors text-sm"
            >
              {MUSCLE_GROUPS.filter((g) => g !== 'all').map((g) => (
                <option key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</option>
              ))}
            </select>
            <input
              type="text"
              value={addForm.equipmentType}
              onChange={(e) => setAddForm({ ...addForm, equipmentType: e.target.value })}
              placeholder="Equipment (e.g. barbell)"
              className="bg-dark-700 border border-dark-600 text-white placeholder-dark-500 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-500 transition-colors text-sm"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={adding}
              className="bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-semibold px-5 py-2 rounded-lg transition-colors text-sm flex items-center gap-2"
            >
              {adding ? <LoadingSpinner size="sm" /> : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-dark-400 hover:text-white px-4 py-2 rounded-lg hover:bg-dark-700 transition-colors text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises…"
            className="w-full bg-dark-800 border border-dark-700 text-white placeholder-dark-500 rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-brand-500 transition-colors text-sm"
          />
          <SearchIcon className="absolute left-3 top-3 w-4 h-4 text-dark-500" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {MUSCLE_GROUPS.map((g) => (
            <button
              key={g}
              onClick={() => setMuscleFilter(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                muscleFilter === g
                  ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
                  : 'bg-dark-800 text-dark-400 border border-dark-700 hover:border-dark-600 hover:text-white'
              }`}
            >
              {g === 'all' ? 'All' : g.charAt(0).toUpperCase() + g.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise grid */}
      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : exercises.length === 0 ? (
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-10 text-center">
          <p className="text-dark-400">No exercises found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {exercises.map((ex) => (
            <div key={ex.id} className="bg-dark-800 border border-dark-700 rounded-xl p-4 hover:border-dark-600 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-white font-medium text-sm">{ex.name}</p>
                  <p className="text-dark-500 text-xs mt-0.5 capitalize">{ex.equipmentType}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${muscleGroupColor(ex.muscleGroup)}`}>
                  {ex.muscleGroup}
                </span>
              </div>
              {ex.pr && (
                <div className="mt-3 pt-3 border-t border-dark-700 flex items-center gap-3 text-xs">
                  <span className="text-dark-500">PR:</span>
                  <span className="text-brand-400 font-semibold">{ex.pr.maxWeight} lbs</span>
                  <span className="text-dark-500">×</span>
                  <span className="text-brand-400 font-semibold">{ex.pr.maxReps} reps</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

function PlusIcon({ className }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>;
}
function SearchIcon({ className }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
}
