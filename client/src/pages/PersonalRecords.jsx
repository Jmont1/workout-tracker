import { useState, useEffect } from 'react';
import { getPersonalRecords } from '../api/records';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, muscleGroupColor } from '../utils/formatters';

export default function PersonalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getPersonalRecords()
      .then((res) => setRecords(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Most recent PR date for highlighting
  const mostRecentDate = records.length > 0
    ? records.reduce((max, r) => (r.achievedAt > max ? r.achievedAt : max), records[0].achievedAt)
    : null;

  const muscleGroups = ['all', ...new Set(records.map((r) => r.exercise.muscleGroup))].sort();

  const filtered = filter === 'all'
    ? records
    : records.filter((r) => r.exercise.muscleGroup === filter);

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Personal Records</h1>
          {!loading && (
            <p className="text-dark-400 text-sm mt-1">{records.length} PR{records.length !== 1 ? 's' : ''} tracked</p>
          )}
        </div>

        {!loading && records.length > 0 && (
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-dark-700 border border-dark-600 text-white rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-brand-500 transition-colors"
          >
            {muscleGroups.map((g) => (
              <option key={g} value={g}>{g === 'all' ? 'All muscle groups' : g.charAt(0).toUpperCase() + g.slice(1)}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : records.length === 0 ? (
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-10 text-center">
          <p className="text-dark-400 text-lg mb-2">No personal records yet</p>
          <p className="text-dark-500 text-sm">PRs are automatically tracked when you log workouts.</p>
        </div>
      ) : (
        <div className="bg-dark-800 border border-dark-700 rounded-xl overflow-hidden">
          {/* Desktop table */}
          <table className="w-full hidden sm:table">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-5 py-3">Exercise</th>
                <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-4 py-3">Muscle</th>
                <th className="text-right text-xs font-semibold text-dark-400 uppercase tracking-wider px-4 py-3">Max Weight</th>
                <th className="text-right text-xs font-semibold text-dark-400 uppercase tracking-wider px-4 py-3">Max Reps</th>
                <th className="text-right text-xs font-semibold text-dark-400 uppercase tracking-wider px-5 py-3">Achieved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {filtered.map((record) => {
                const isRecent = record.achievedAt === mostRecentDate;
                return (
                  <tr key={record.id} className={`transition-colors ${isRecent ? 'bg-brand-500/5' : 'hover:bg-dark-700/50'}`}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        {isRecent && <span className="text-brand-400 text-xs font-bold">NEW</span>}
                        <span className="text-white font-medium text-sm">{record.exercise.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${muscleGroupColor(record.exercise.muscleGroup)}`}>
                        {record.exercise.muscleGroup}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="text-white font-semibold">{record.maxWeight}</span>
                      <span className="text-dark-400 text-xs ml-1">lbs</span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="text-white font-semibold">{record.maxReps}</span>
                      <span className="text-dark-400 text-xs ml-1">reps</span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-dark-400 text-sm">
                      {formatDate(record.achievedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-dark-700">
            {filtered.map((record) => {
              const isRecent = record.achievedAt === mostRecentDate;
              return (
                <div key={record.id} className={`px-4 py-4 ${isRecent ? 'bg-brand-500/5' : ''}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {isRecent && <span className="text-brand-400 text-xs font-bold">NEW</span>}
                      <span className="text-white font-medium">{record.exercise.name}</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${muscleGroupColor(record.exercise.muscleGroup)}`}>
                      {record.exercise.muscleGroup}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-dark-400">Weight: <span className="text-white font-semibold">{record.maxWeight} lbs</span></span>
                    <span className="text-dark-400">Reps: <span className="text-white font-semibold">{record.maxReps}</span></span>
                  </div>
                  <p className="text-dark-500 text-xs mt-1">{formatDate(record.achievedAt)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Layout>
  );
}
