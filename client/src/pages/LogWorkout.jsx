import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createWorkout } from '../api/workouts';
import Layout from '../components/Layout';
import ExerciseSearch from '../components/ExerciseSearch';
import SetInput from '../components/SetInput';
import LoadingSpinner from '../components/LoadingSpinner';
import { muscleGroupColor } from '../utils/formatters';

const today = new Date().toISOString().split('T')[0];

function newSet(setNumber = 1) {
  return { setNumber, weight: '', reps: '' };
}

export default function LogWorkout() {
  const navigate = useNavigate();
  const [date, setDate] = useState(today);
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState([]);
  const [saving, setSaving] = useState(false);

  const addExercise = (ex) => {
    if (exercises.find((e) => e.exerciseId === ex.id)) {
      toast.error(`${ex.name} already added`);
      return;
    }
    setExercises((prev) => [...prev, { exerciseId: ex.id, exercise: ex, sets: [newSet(1)] }]);
  };

  const removeExercise = (exerciseId) => {
    setExercises((prev) => prev.filter((e) => e.exerciseId !== exerciseId));
  };

  const updateSets = (exerciseId, sets) => {
    setExercises((prev) =>
      prev.map((e) => (e.exerciseId === exerciseId ? { ...e, sets } : e))
    );
  };

  const addSet = (exerciseId) => {
    setExercises((prev) =>
      prev.map((e) =>
        e.exerciseId === exerciseId
          ? { ...e, sets: [...e.sets, newSet(e.sets.length + 1)] }
          : e
      )
    );
  };

  const removeSet = (exerciseId, index) => {
    setExercises((prev) =>
      prev.map((e) =>
        e.exerciseId === exerciseId
          ? {
              ...e,
              sets: e.sets
                .filter((_, i) => i !== index)
                .map((s, i) => ({ ...s, setNumber: i + 1 })),
            }
          : e
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (exercises.length === 0) {
      toast.error('Add at least one exercise');
      return;
    }

    for (const ex of exercises) {
      for (const s of ex.sets) {
        if (!s.weight || !s.reps || Number(s.weight) < 0 || Number(s.reps) < 1) {
          toast.error(`Fill in all sets for ${ex.exercise.name}`);
          return;
        }
      }
    }

    setSaving(true);
    try {
      await createWorkout({ date, notes, exercises });
      toast.success('Workout saved! Any new PRs have been recorded. 💪');
      navigate('/history');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save workout');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-white mb-6">Log Workout</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Date & Notes */}
          <div className="bg-dark-800 border border-dark-700 rounded-xl p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                max={today}
                onChange={(e) => setDate(e.target.value)}
                className="bg-dark-700 border border-dark-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-500 transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How did it go? Any observations…"
                rows={2}
                className="w-full bg-dark-700 border border-dark-600 text-white placeholder-dark-500 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-500 transition-colors text-sm resize-none"
              />
            </div>
          </div>

          {/* Exercise search */}
          <div className="bg-dark-800 border border-dark-700 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-dark-300 uppercase tracking-wider mb-3">Add Exercises</h2>
            <ExerciseSearch
              onSelect={addExercise}
              exclude={exercises.map((e) => e.exerciseId)}
            />
          </div>

          {/* Exercise list */}
          {exercises.length > 0 && (
            <div className="space-y-4">
              {exercises.map((ex) => (
                <div key={ex.exerciseId} className="bg-dark-800 border border-dark-700 rounded-xl p-5 animate-slide-up">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold">{ex.exercise.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${muscleGroupColor(ex.exercise.muscleGroup)}`}>
                        {ex.exercise.muscleGroup}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeExercise(ex.exerciseId)}
                      className="text-dark-500 hover:text-red-400 transition-colors"
                    >
                      <XIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <SetInput
                    sets={ex.sets}
                    onChange={(sets) => updateSets(ex.exerciseId, sets)}
                    onAddSet={() => addSet(ex.exerciseId)}
                    onRemoveSet={(i) => removeSet(ex.exerciseId, i)}
                  />
                </div>
              ))}
            </div>
          )}

          {exercises.length > 0 && (
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {saving ? <><LoadingSpinner size="sm" /> Saving…</> : 'Save Workout'}
            </button>
          )}
        </form>
      </div>
    </Layout>
  );
}

function XIcon({ className }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
}
