import { PrismaClient } from '@prisma/client';
import { GameService } from './game.service';

const prisma = new PrismaClient();
const gameService = new GameService(prisma);

async function runDemo() {
  console.log('=== Starting Evaluation Demo App ===');

  try {
    // 1. יצירת משתמש דמי בבסיס הנתונים
    const dummyUser = await prisma.user.upsert({
      where: { email: 'player1@example.com' },
      update: {},
      create: {
        email: 'player1@example.com',
        name: 'John Doe'
      }
    });
    console.log(`[Setup] Dummy User ready: ${dummyUser.name} (${dummyUser.id})`);

    // 2. יצירת משחק במצב המתנה
    const dummyGame = await prisma.game.create({
      data: {
        title: 'Epic Championship Match',
        status: 'WAITING'
      }
    });
    console.log(`[Setup] Dummy Game created: ${dummyGame.title} (${dummyGame.id})`);

    // 3. בדיקה 1: רישום תקין לחלוטין
    console.log('\n[Test 1] Attempting valid joinGame()...');
    const result1 = await gameService.joinGame(dummyUser.id, dummyGame.id);
    console.log('Result:', JSON.stringify(result1, null, 2));

    // 4. בדיקה 2: ניסיון רישום כפול (אמור להיכשל)
    console.log('\n[Test 2] Attempting duplicate joinGame() (Should Fail)...');
    try {
      await gameService.joinGame(dummyUser.id, dummyGame.id);
    } catch (error: any) {
      console.log('Caught Expected Error:', error.message);
    }

    // 5. בדיקה 3: ניסיון רישום למשחק סגור
    const finishedGame = await prisma.game.create({
      data: {
        title: 'Past Completed Game',
        status: 'FINISHED'
      }
    });
    console.log(`\n[Setup] Finished Game created: (${finishedGame.id})`);

    console.log('[Test 3] Attempting to join a FINISHED game (Should Fail)...');
    try {
      await gameService.joinGame(dummyUser.id, finishedGame.id);
    } catch (error: any) {
      console.log('Caught Expected Error:', error.message);
    }

    console.log('\n=== Demo Completed Successfully ===');

  } catch (criticalError) {
    console.error('Critical Error during demo execution:', criticalError);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runDemo();