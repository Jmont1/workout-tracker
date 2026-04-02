export default function SetInput({ sets, onChange, onAddSet, onRemoveSet }) {
  const handleChange = (index, field, value) => {
    const updated = sets.map((s, i) =>
      i === index ? { ...s, [field]: value } : s
    );
    onChange(updated);
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-12 gap-2 text-xs text-dark-400 px-1">
        <span className="col-span-1">#</span>
        <span className="col-span-5">Weight (lbs)</span>
        <span className="col-span-4">Reps</span>
        <span className="col-span-2"></span>
      </div>

      {sets.map((set, i) => (
        <div key={i} className="grid grid-cols-12 gap-2 items-center">
          <span className="col-span-1 text-dark-500 text-sm text-center">{i + 1}</span>
          <input
            type="number"
            min="0"
            step="2.5"
            value={set.weight}
            onChange={(e) => handleChange(i, 'weight', e.target.value)}
            placeholder="0"
            className="col-span-5 bg-dark-700 border border-dark-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-500 transition-colors"
          />
          <input
            type="number"
            min="1"
            value={set.reps}
            onChange={(e) => handleChange(i, 'reps', e.target.value)}
            placeholder="0"
            className="col-span-4 bg-dark-700 border border-dark-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-500 transition-colors"
          />
          <button
            type="button"
            onClick={() => onRemoveSet(i)}
            disabled={sets.length === 1}
            className="col-span-2 flex justify-center text-dark-500 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={onAddSet}
        className="w-full py-2 border border-dashed border-dark-600 text-dark-400 hover:border-brand-500 hover:text-brand-400 rounded-lg text-sm transition-colors"
      >
        + Add Set
      </button>
    </div>
  );
}

function TrashIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}
