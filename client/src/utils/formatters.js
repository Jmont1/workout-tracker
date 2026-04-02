export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatShortDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatWeight(weight) {
  return weight % 1 === 0 ? `${weight}` : `${weight.toFixed(1)}`;
}

export function groupSetsByExercise(sets) {
  const map = {};
  sets.forEach((s) => {
    const key = s.exerciseId;
    if (!map[key]) {
      map[key] = { exercise: s.exercise, sets: [] };
    }
    map[key].sets.push(s);
  });
  return Object.values(map);
}

export function getTotalVolume(sets) {
  return sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
}

export function getUniqueExerciseCount(sets) {
  return new Set(sets.map((s) => s.exerciseId)).size;
}

export function muscleGroupColor(group) {
  const map = {
    chest: 'bg-red-500/20 text-red-400',
    back: 'bg-blue-500/20 text-blue-400',
    legs: 'bg-green-500/20 text-green-400',
    shoulders: 'bg-yellow-500/20 text-yellow-400',
    arms: 'bg-purple-500/20 text-purple-400',
    core: 'bg-orange-500/20 text-orange-400',
    other: 'bg-gray-500/20 text-gray-400',
  };
  return map[group] || map.other;
}
