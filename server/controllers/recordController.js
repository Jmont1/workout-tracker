const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getPersonalRecords = async (req, res) => {
  const userId = req.userId;

  try {
    const records = await prisma.personalRecord.findMany({
      where: { userId },
      include: { exercise: true },
      orderBy: { achievedAt: 'desc' },
    });

    res.json(records);
  } catch (err) {
    console.error('Get PRs error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getPersonalRecord = async (req, res) => {
  const { exerciseId } = req.params;
  const userId = req.userId;

  try {
    const record = await prisma.personalRecord.findUnique({
      where: { userId_exerciseId: { userId, exerciseId } },
      include: { exercise: true },
    });

    if (!record) return res.status(404).json({ error: 'No PR found for this exercise' });
    res.json(record);
  } catch (err) {
    console.error('Get PR error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getPersonalRecords, getPersonalRecord };
