const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getExercises = async (req, res) => {
  const { search, muscleGroup } = req.query;
  const userId = req.userId;

  const where = {};
  if (search) {
    where.name = { contains: search, mode: 'insensitive' };
  }
  if (muscleGroup && muscleGroup !== 'all') {
    where.muscleGroup = muscleGroup;
  }

  try {
    const exercises = await prisma.exercise.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    // Attach PR info for each exercise
    const prs = await prisma.personalRecord.findMany({
      where: { userId, exerciseId: { in: exercises.map((e) => e.id) } },
    });

    const prMap = {};
    prs.forEach((pr) => { prMap[pr.exerciseId] = pr; });

    const enriched = exercises.map((ex) => ({
      ...ex,
      pr: prMap[ex.id] || null,
    }));

    res.json(enriched);
  } catch (err) {
    console.error('Get exercises error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getExercise = async (req, res) => {
  const { id } = req.params;

  try {
    const exercise = await prisma.exercise.findUnique({ where: { id } });
    if (!exercise) return res.status(404).json({ error: 'Exercise not found' });
    res.json(exercise);
  } catch (err) {
    console.error('Get exercise error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const createExercise = async (req, res) => {
  const { name, muscleGroup, equipmentType } = req.body;

  if (!name || !muscleGroup || !equipmentType) {
    return res.status(400).json({ error: 'Name, muscleGroup, and equipmentType are required' });
  }

  const validMuscleGroups = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'other'];
  if (!validMuscleGroups.includes(muscleGroup)) {
    return res.status(400).json({ error: 'Invalid muscle group' });
  }

  try {
    const exercise = await prisma.exercise.create({
      data: { name, muscleGroup, equipmentType },
    });
    res.status(201).json(exercise);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Exercise with this name already exists' });
    }
    console.error('Create exercise error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getExercises, getExercise, createExercise };
