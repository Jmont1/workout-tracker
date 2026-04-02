import { useState } from 'react';
import toast from 'react-hot-toast';
import { deleteWorkout } from '../api/workouts';
import { useWorkouts } from '../hooks/useWorkouts';
import Layout from '../components/Layout';
import WorkoutCard from '../components/WorkoutCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function WorkoutHistory() {
  const { workouts, total, loading, error, loadMore, refresh, hasMore } = useWorkouts(15);
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteWorkout(id);
      toast.success('Workout deleted');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Workout History</h1>
          {!loading && <p className="text-dark-400 text-sm mt-1">{total} workout{total !== 1 ? 's' : ''} logged</p>}
        </div>
      </div>

      {loading && workouts.length === 0 ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm">
          {error}
        </div>
      ) : workouts.length === 0 ? (
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-10 text-center">
          <p className="text-dark-400 text-lg mb-2">No workouts yet</p>
          <p className="text-dark-500 text-sm">Start logging to see your history here.</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {workouts.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onDelete={deletingId ? undefined : handleDelete}
              />
            ))}
          </div>

          {hasMore && (
            <div className="text-center mt-6">
              <button
                onClick={loadMore}
                disabled={loading}
                className="bg-dark-700 hover:bg-dark-600 text-dark-300 hover:text-white font-medium px-6 py-2.5 rounded-xl transition-colors text-sm flex items-center gap-2 mx-auto disabled:opacity-50"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
