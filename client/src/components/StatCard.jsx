export default function StatCard({ label, value, sub, icon: Icon, accent = false }) {
  return (
    <div className={`rounded-xl p-5 border ${accent ? 'bg-brand-500/10 border-brand-500/30' : 'bg-dark-800 border-dark-700'}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-400 text-sm font-medium">{label}</p>
          <p className={`text-3xl font-bold mt-1 ${accent ? 'text-brand-400' : 'text-white'}`}>{value}</p>
          {sub && <p className="text-dark-500 text-xs mt-1">{sub}</p>}
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg ${accent ? 'bg-brand-500/20' : 'bg-dark-700'}`}>
            <Icon className={`w-5 h-5 ${accent ? 'text-brand-400' : 'text-dark-400'}`} />
          </div>
        )}
      </div>
    </div>
  );
}
