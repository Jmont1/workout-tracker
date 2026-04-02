const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const exercises = [
  { name: 'Bench Press', muscleGroup: 'chest', equipmentType: 'barbell' },
  { name: 'Squat', muscleGroup: 'legs', equipmentType: 'barbell' },
  { name: 'Deadlift', muscleGroup: 'back', equipmentType: 'barbell' },
  { name: 'Overhead Press', muscleGroup: 'shoulders', equipmentType: 'barbell' },
  { name: 'Barbell Row', muscleGroup: 'back', equipmentType: 'barbell' },
  { name: 'Pull Up', muscleGroup: 'back', equipmentType: 'bodyweight' },
  { name: 'Dumbbell Curl', muscleGroup: 'arms', equipmentType: 'dumbbell' },
  { name: 'Tricep Pushdown', muscleGroup: 'arms', equipmentType: 'cable' },
  { name: 'Leg Press', muscleGroup: 'legs', equipmentType: 'machine' },
  { name: 'Plank', muscleGroup: 'core', equipmentType: 'bodyweight' },
  { name: 'Incline Bench Press', muscleGroup: 'chest', equipmentType: 'barbell' },
  { name: 'Lat Pulldown', muscleGroup: 'back', equipmentType: 'cable' },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'shoulders', equipmentType: 'dumbbell' },
  { name: 'Leg Curl', muscleGroup: 'legs', equipmentType: 'machine' },
  { name: 'Cable Fly', muscleGroup: 'chest', equipmentType: 'cable' },
  { name: 'Face Pull', muscleGroup: 'shoulders', equipmentType: 'cable' },
  { name: 'Hammer Curl', muscleGroup: 'arms', equipmentType: 'dumbbell' },
  { name: 'Romanian Deadlift', muscleGroup: 'legs', equipmentType: 'barbell' },
  { name: 'Dips', muscleGroup: 'chest', equipmentType: 'bodyweight' },
  { name: 'Ab Wheel Rollout', muscleGroup: 'core', equipmentType: 'other' },
];

async function main() {
  console.log('Seeding exercises...');

  for (const exercise of exercises) {
    await prisma.exercise.upsert({
      where: { name: exercise.name },
      update: {},
      create: exercise,
    });
  }

  console.log(`Seeded ${exercises.length} exercises.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
