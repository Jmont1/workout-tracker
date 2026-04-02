import { useState } from 'react';
import { formatDate, groupSetsByExercise, getTotalVolume, muscleGroupColor } from '../utils/formatters';

export default function WorkoutCard({ workout, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const grouped = groupSetsByExercise(workout.workoutSets);
  const totalVolume = getTotalVolume(workout.workoutSets);
  const exerciseCount = grouped.length;

  const handleDelete = () => {
    if (!confirming) { setConfirming(true); return; }
    onDelete(workout.id);
  };

  return (
    <div className="bg-dark-800 border border-dark-700 rounded-xl overflow-hidden animate-fade-in">
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left px-5 py-4 flex items-center justify-between hover:bg-dark-700/50 transition-colors"
      >
        <div>
          <p className="text-white font-semibold">{formatDate(workout.date)}</p>
          <p className="text-dark-400 text-sm mt-0.5">
            {exerciseCount} exercise{exerciseCount !== 1 ? 's' : ''} · {workout.workoutSets.length} sets · {Math.round(totalVolume).toLocaleString()} lbs total
          </p>
        </div>
        <ChevronIcon expanded={expanded} />
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-dark-700 px-5 py-4 space-y-4 animate-slide-up">
          {workout.notes && (
            <p className="text-dark-400 text-sm italic border-l-2 border-dark-600 pl-3">{workout.notes}</p>
          )}

          {grouped.map(({ exercise, sets }) => (
            <div key={exercise.id}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white font-medium text-sm">{exercise.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${muscleGroupColor(exercise.muscleGroup)}`}>
                  {exercise.muscleGroup}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-xs text-dark-400 mb-1 px-1">
                <span>Set</span><span>Weight</span><span>Reps</span>
              </div>
              {sets.map((s) => (
                <div key={s.id} className="grid grid-cols-3 gap-1 text-sm px-1 py-0.5">
                  <span className="text-dark-500">{s.setNumber}</span>
                  <span className="text-white">{s.weight} lbs</span>
                  <span className="text-white">{s.reps}</span>
                </div>
              ))}
            </div>
          ))}

          {onDelete && (
            <div className="pt-2 border-t border-dark-700 flex justify-end">
              <button
                onClick={handleDelete}
                onBlur={() => setConfirming(false)}
                className={`text-sm px-4 py-1.5 rounded-lg transition-colors ${
                  confirming
                    ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                    : 'text-dark-400 hover:text-red-400 hover:bg-red-500/10'
                }`}
              >
                {confirming ? 'Confirm delete?' : 'Delete workout'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ expanded }) {
  return (
    <svg
      className={`w-5 h-5 text-dark-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}
