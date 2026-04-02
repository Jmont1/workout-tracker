import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { getExercises } from '../api/exercises';
import { getExerciseProgress, getVolumeProgress, getWeeklyFrequency } from '../api/progress';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatShortDate } from '../utils/formatters';

const CHART_COLORS = { primary: '#3b82f6', secondary: '#22c55e', muted: '#475569' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-800 border border-dark-600 rounded-lg px-3 py-2 text-sm shadow-xl">
      <p className="text-dark-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-semibold">
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
          {p.unit || ''}
        </p>
      ))}
    </div>
  );
};

export default function Progress() {
  const [exercises, setExercises] = useState([]);
  const [selectedEx, setSelectedEx] = useState('');
  const [exProgress, setExProgress] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState({ exercises: true, chart: false, volume: true, weekly: true });

  useEffect(() => {
    getExercises()
      .then((res) => {
        setExercises(res.data);
        if (res.data.length > 0) setSelectedEx(res.data[0].id);
      })
      .finally(() => setLoading((l) => ({ ...l, exercises: false })));

    getVolumeProgress()
      .then((res) => setVolumeData(res.data.map((d) => ({ ...d, date: formatShortDate(d.date), volume: Math.round(d.volume) }))))
      .finally(() => setLoading((l) => ({ ...l, volume: false })));

    getWeeklyFrequency()
      .then((res) => setWeeklyData(res.data))
      .finally(() => setLoading((l) => ({ ...l, weekly: false })));
  }, []);

  useEffect(() => {
    if (!selectedEx) return;
    setLoading((l) => ({ ...l, chart: true }));
    getExerciseProgress(selectedEx)
      .then((res) => setExProgress(res.data.map((d) => ({ ...d, date: formatShortDate(d.date) }))))
      .finally(() => setLoading((l) => ({ ...l, chart: false })));
  }, [selectedEx]);

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-white mb-6">Progress</h1>

      <div className="space-y-6">
        {/* Exercise strength chart */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <h2 className="text-base font-semibold text-white">Max Weight Over Time</h2>
            {loading.exercises ? (
              <LoadingSpinner size="sm" />
            ) : (
              <select
                value={selectedEx}
                onChange={(e) => setSelectedEx(e.target.value)}
                className="bg-dark-700 border border-dark-600 text-white rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-brand-500 transition-colors"
              >
                {exercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.name}</option>
                ))}
              </select>
            )}
          </div>

          {loading.chart ? (
            <div className="flex justify-center py-12"><LoadingSpinner /></div>
          ) : exProgress.length < 2 ? (
            <EmptyChart message="Log this exercise at least twice to see your strength curve." />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={exProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} unit=" lbs" width={60} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name="Max Weight"
                  unit=" lbs"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2.5}
                  dot={{ fill: CHART_COLORS.primary, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Volume chart */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-5">
          <h2 className="text-base font-semibold text-white mb-5">Total Volume Per Session</h2>
          {loading.volume ? (
            <div className="flex justify-center py-12"><LoadingSpinner /></div>
          ) : volumeData.length < 2 ? (
            <EmptyChart message="Log more workouts to track your total volume over time." />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={volumeData.slice(-20)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} unit=" lbs" width={70} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="volume" name="Volume" unit=" lbs" fill={CHART_COLORS.secondary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Weekly frequency */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-5">
          <h2 className="text-base font-semibold text-white mb-5">Weekly Workout Frequency</h2>
          {loading.weekly ? (
            <div className="flex justify-center py-12"><LoadingSpinner /></div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Workouts" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </Layout>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="flex items-center justify-center py-12 border border-dashed border-dark-600 rounded-lg">
      <p className="text-dark-500 text-sm text-center max-w-xs">{message}</p>
    </div>
  );
}
