const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const createWorkout = async (req, res) => {
  const { date, notes, exercises } = req.body;
  const userId = req.userId;

  if (!date || !exercises || exercises.length === 0) {
    return res.status(400).json({ error: 'Date and at least one exercise are required' });
  }

  try {
    const workout = await prisma.$transaction(async (tx) => {
      const newWorkout = await tx.workout.create({
        data: {
          userId,
          date: new Date(date),
          notes: notes || null,
        },
      });

      const setsData = [];
      for (const ex of exercises) {
        for (const set of ex.sets) {
          setsData.push({
            workoutId: newWorkout.id,
            exerciseId: ex.exerciseId,
            setNumber: set.setNumber,
            reps: parseInt(set.reps),
            weight: parseFloat(set.weight),
          });
        }
      }

      await tx.workoutSet.createMany({ data: setsData });

      // Auto-detect and update PRs
      for (const ex of exercises) {
        const maxSet = ex.sets.reduce(
          (best, s) => (parseFloat(s.weight) > best.weight ? { weight: parseFloat(s.weight), reps: parseInt(s.reps) } : best),
          { weight: 0, reps: 0 }
        );

        const existing = await tx.personalRecord.findUnique({
          where: { userId_exerciseId: { userId, exerciseId: ex.exerciseId } },
        });

        if (!existing || maxSet.weight > existing.maxWeight) {
          await tx.personalRecord.upsert({
            where: { userId_exerciseId: { userId, exerciseId: ex.exerciseId } },
            update: { maxWeight: maxSet.weight, maxReps: maxSet.reps, achievedAt: new Date(date) },
            create: {
              userId,
              exerciseId: ex.exerciseId,
              maxWeight: maxSet.weight,
              maxReps: maxSet.reps,
              achievedAt: new Date(date),
            },
          });
        }
      }

      return newWorkout;
    });

    const full = await prisma.workout.findUnique({
      where: { id: workout.id },
      include: {
        workoutSets: {
          include: { exercise: true },
          orderBy: [{ exerciseId: 'asc' }, { setNumber: 'asc' }],
        },
      },
    });

    res.status(201).json(full);
  } catch (err) {
    console.error('Create workout error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getWorkouts = async (req, res) => {
  const userId = req.userId;
  const { limit = 20, offset = 0 } = req.query;

  try {
    const [workouts, total] = await Promise.all([
      prisma.workout.findMany({
        where: { userId },
        include: {
          workoutSets: {
            include: { exercise: true },
            orderBy: [{ exerciseId: 'asc' }, { setNumber: 'asc' }],
          },
        },
        orderBy: { date: 'desc' },
        take: parseInt(limit),
        skip: parseInt(offset),
      }),
      prisma.workout.count({ where: { userId } }),
    ]);

    res.json({ workouts, total });
  } catch (err) {
    console.error('Get workouts error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getWorkout = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const workout = await prisma.workout.findFirst({
      where: { id, userId },
      include: {
        workoutSets: {
          include: { exercise: true },
          orderBy: [{ exerciseId: 'asc' }, { setNumber: 'asc' }],
        },
      },
    });

    if (!workout) return res.status(404).json({ error: 'Workout not found' });
    res.json(workout);
  } catch (err) {
    console.error('Get workout error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteWorkout = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const workout = await prisma.workout.findFirst({ where: { id, userId } });
    if (!workout) return res.status(404).json({ error: 'Workout not found' });

    await prisma.workout.delete({ where: { id } });
    res.json({ message: 'Workout deleted' });
  } catch (err) {
    console.error('Delete workout error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getDashboardStats = async (req, res) => {
  const userId = req.userId;

  try {
    const [totalWorkouts, recentWorkouts, allSets] = await Promise.all([
      prisma.workout.count({ where: { userId } }),
      prisma.workout.findMany({
        where: { userId },
        include: {
          workoutSets: { include: { exercise: true }, orderBy: [{ exerciseId: 'asc' }, { setNumber: 'asc' }] },
        },
        orderBy: { date: 'desc' },
        take: 5,
      }),
      prisma.workoutSet.count({
        where: { workout: { userId } },
      }),
    ]);

    // Calculate streak
    const workoutDates = await prisma.workout.findMany({
      where: { userId },
      select: { date: true },
      orderBy: { date: 'desc' },
    });

    let streak = 0;
    if (workoutDates.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let check = new Date(today);

      const dateSet = new Set(
        workoutDates.map((w) => {
          const d = new Date(w.date);
          d.setHours(0, 0, 0, 0);
          return d.getTime();
        })
      );

      // Allow streak if worked out today or yesterday
      if (!dateSet.has(check.getTime())) {
        check.setDate(check.getDate() - 1);
      }

      while (dateSet.has(check.getTime())) {
        streak++;
        check.setDate(check.getDate() - 1);
      }
    }

    res.json({
      totalWorkouts,
      totalSets: allSets,
      streak,
      recentWorkouts,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { createWorkout, getWorkouts, getWorkout, deleteWorkout, getDashboardStats };
