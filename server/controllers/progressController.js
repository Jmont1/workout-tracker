const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Max weight lifted per session for a specific exercise
const getExerciseProgress = async (req, res) => {
  const { exerciseId } = req.params;
  const userId = req.userId;

  try {
    const sets = await prisma.workoutSet.findMany({
      where: {
        exerciseId,
        workout: { userId },
      },
      include: { workout: { select: { date: true } } },
      orderBy: { workout: { date: 'asc' } },
    });

    // Group by workout date → max weight that session
    const byDate = {};
    sets.forEach((s) => {
      const dateStr = s.workout.date.toISOString().split('T')[0];
      if (!byDate[dateStr] || s.weight > byDate[dateStr].weight) {
        byDate[dateStr] = { date: dateStr, weight: s.weight, reps: s.reps };
      }
    });

    const data = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
    res.json(data);
  } catch (err) {
    console.error('Exercise progress error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Total volume (weight × reps) per workout session
const getVolumeProgress = async (req, res) => {
  const userId = req.userId;
  const { exerciseId } = req.query;

  try {
    const where = { workout: { userId } };
    if (exerciseId) where.exerciseId = exerciseId;

    const sets = await prisma.workoutSet.findMany({
      where,
      include: { workout: { select: { date: true, id: true } } },
      orderBy: { workout: { date: 'asc' } },
    });

    const byWorkout = {};
    sets.forEach((s) => {
      const key = s.workout.id;
      const dateStr = s.workout.date.toISOString().split('T')[0];
      if (!byWorkout[key]) {
        byWorkout[key] = { date: dateStr, volume: 0 };
      }
      byWorkout[key].volume += s.weight * s.reps;
    });

    const data = Object.values(byWorkout).sort((a, b) => a.date.localeCompare(b.date));
    res.json(data);
  } catch (err) {
    console.error('Volume progress error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Workouts per week for the last 12 weeks
const getWeeklyFrequency = async (req, res) => {
  const userId = req.userId;

  try {
    const twelveWeeksAgo = new Date();
    twelveWeeksAgo.setDate(twelveWeeksAgo.getDate() - 84);

    const workouts = await prisma.workout.findMany({
      where: { userId, date: { gte: twelveWeeksAgo } },
      select: { date: true },
      orderBy: { date: 'asc' },
    });

    // Group by ISO week
    const byWeek = {};
    workouts.forEach((w) => {
      const d = new Date(w.date);
      const year = d.getFullYear();
      const week = getISOWeek(d);
      const key = `${year}-W${String(week).padStart(2, '0')}`;
      byWeek[key] = (byWeek[key] || 0) + 1;
    });

    // Build last 12 weeks including zeros
    const result = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i * 7);
      const year = d.getFullYear();
      const week = getISOWeek(d);
      const key = `${year}-W${String(week).padStart(2, '0')}`;
      result.push({ week: key, count: byWeek[key] || 0 });
    }

    res.json(result);
  } catch (err) {
    console.error('Weekly frequency error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

function getISOWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

module.exports = { getExerciseProgress, getVolumeProgress, getWeeklyFrequency };
