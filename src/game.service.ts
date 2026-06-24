import { PrismaClient, GameStatus, ParticipantRole } from '@prisma/client';

export class GameService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Allows a user to join a game after thorough validation.
   */
  async joinGame(userId: string, gameId: string) {
    if (!userId || !gameId) {
      throw new Error('Both userId and gameId must be provided.');
    }

    // שליפת הנתונים במקביל לאופטימיזציה
    const [game, existingParticipant] = await Promise.all([
      this.prisma.game.findUnique({ where: { id: gameId } }),
      this.prisma.gameParticipant.findUnique({
        where: {
          userId_gameId: { userId, gameId }
        }
      })
    ]);

    if (!game) {
      throw new Error(`Validation Failed: Game with ID ${gameId} does not exist.`);
    }

    if (game.status !== GameStatus.WAITING) {
      throw new Error(`Validation Failed: Cannot join game. Current status is ${game.status}, expected WAITING.`);
    }

    if (existingParticipant) {
      throw new Error(`Validation Failed: User ${userId} is already registered to game ${gameId}.`);
    }

    // רישום המשתמש למשחק
    const newParticipant = await this.prisma.gameParticipant.create({
      data: {
        userId,
        gameId,
        role: ParticipantRole.PLAYER
      },
      include: {
        user: true,
        game: true
      }
    });

    return {
      success: true,
      message: `User '${newParticipant.user.name}' successfully joined the game '${newParticipant.game.title}'.`,
      data: newParticipant
    };
  }
}