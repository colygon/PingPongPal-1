import {
  users,
  bookings,
  matches,
  challenges,
  coworkerRequests,
  eventBlocks,
  type User,
  type UpsertUser,
  type Booking,
  type InsertBooking,
  type Match,
  type InsertMatch,
  type Challenge,
  type InsertChallenge,
  type CoworkerRequest,
  type InsertCoworkerRequest,
  type EventBlock,
  type InsertEventBlock,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, or } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookingsByUser(userId: string): Promise<Booking[]>;
  getBookingsByTimeRange(startTime: Date, endTime: Date): Promise<Booking[]>;
  updateBookingStatus(id: string, status: 'active' | 'completed' | 'cancelled'): Promise<void>;
  
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getMatchesByUser(userId: string): Promise<Match[]>;
  getRecentMatches(limit?: number): Promise<Match[]>;
  approveMatch(matchId: string, approverId: string): Promise<void>;
  disputeMatch(matchId: string, disputerId: string): Promise<void>;
  
  // Challenge operations
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getChallengesByUser(userId: string): Promise<Challenge[]>;
  respondToChallenge(challengeId: string, status: 'accepted' | 'declined'): Promise<void>;
  
  // Coworker request operations
  createCoworkerRequest(request: InsertCoworkerRequest): Promise<CoworkerRequest>;
  getActiveCoworkerRequests(): Promise<CoworkerRequest[]>;
  deactivateCoworkerRequest(id: string): Promise<void>;
  
  // Leaderboard operations
  getLeaderboard(limit?: number): Promise<User[]>;
  updateUserStats(userId: string, isWin: boolean, points: number): Promise<void>;
  
  // Event block operations
  createEventBlock(eventBlock: InsertEventBlock): Promise<EventBlock>;
  getEventBlocks(): Promise<EventBlock[]>;
  getConflictingEventBlocks(startTime: Date, endTime: Date): Promise<EventBlock[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getBookingsByUser(userId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.startTime));
  }

  async getBookingsByTimeRange(startTime: Date, endTime: Date): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(
        and(
          gte(bookings.startTime, startTime),
          lte(bookings.endTime, endTime),
          eq(bookings.status, 'active')
        )
      );
  }

  async updateBookingStatus(id: string, status: 'active' | 'completed' | 'cancelled'): Promise<void> {
    await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id));
  }

  // Match operations
  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db.insert(matches).values(match).returning();
    return newMatch;
  }

  async getMatchesByUser(userId: string): Promise<Match[]> {
    return await db
      .select()
      .from(matches)
      .where(or(eq(matches.winnerId, userId), eq(matches.loserId, userId)))
      .orderBy(desc(matches.createdAt));
  }

  async getRecentMatches(limit: number = 10): Promise<Match[]> {
    return await db
      .select()
      .from(matches)
      .orderBy(desc(matches.createdAt))
      .limit(limit);
  }

  async approveMatch(matchId: string, approverId: string): Promise<void> {
    const [match] = await db
      .select()
      .from(matches)
      .where(eq(matches.id, matchId));

    if (match && (match.loserId === approverId || match.loserCoworkerId === approverId)) {
      await db
        .update(matches)
        .set({ 
          status: 'approved',
          approvedAt: new Date()
        })
        .where(eq(matches.id, matchId));

      // Update user stats
      await this.updateUserStats(match.winnerId, true, match.pointsAwarded || 0);
      if (match.loserId) {
        await this.updateUserStats(match.loserId, false, 0);
      }

      if (match.winnerCoworkerId) {
        await this.updateUserStats(match.winnerCoworkerId, true, match.pointsAwarded || 0);
      }
      if (match.loserCoworkerId) {
        await this.updateUserStats(match.loserCoworkerId, false, 0);
      }
    }
  }

  async disputeMatch(matchId: string, disputerId: string): Promise<void> {
    await db
      .update(matches)
      .set({ status: 'disputed' })
      .where(eq(matches.id, matchId));
  }

  // Challenge operations
  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const [newChallenge] = await db.insert(challenges).values(challenge).returning();
    return newChallenge;
  }

  async getChallengesByUser(userId: string): Promise<Challenge[]> {
    return await db
      .select()
      .from(challenges)
      .where(or(eq(challenges.challengerId, userId), eq(challenges.challengedId, userId)))
      .orderBy(desc(challenges.createdAt));
  }

  async respondToChallenge(challengeId: string, status: 'accepted' | 'declined'): Promise<void> {
    await db
      .update(challenges)
      .set({ status })
      .where(eq(challenges.id, challengeId));
  }

  // Coworker request operations
  async createCoworkerRequest(request: InsertCoworkerRequest): Promise<CoworkerRequest> {
    const [newRequest] = await db.insert(coworkerRequests).values(request).returning();
    return newRequest;
  }

  async getActiveCoworkerRequests(): Promise<CoworkerRequest[]> {
    return await db
      .select()
      .from(coworkerRequests)
      .where(eq(coworkerRequests.isActive, true))
      .orderBy(desc(coworkerRequests.createdAt));
  }

  async deactivateCoworkerRequest(id: string): Promise<void> {
    await db
      .update(coworkerRequests)
      .set({ isActive: false })
      .where(eq(coworkerRequests.id, id));
  }

  // Leaderboard operations
  async getLeaderboard(limit: number = 10): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.points), desc(users.totalBookings))
      .limit(limit);
  }

  async updateUserStats(userId: string, isWin: boolean, points: number): Promise<void> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (user) {
      const newSharingStreak = isWin ? (user.sharingStreak || 0) + 1 : 0;
      
      await db
        .update(users)
        .set({
          points: (user.points || 0) + points,
          meetingsAttended: (user.meetingsAttended || 0) + 1,
          sharingStreak: newSharingStreak,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    }
  }

  // Event block operations
  async createEventBlock(eventBlock: InsertEventBlock): Promise<EventBlock> {
    const [newEventBlock] = await db.insert(eventBlocks).values(eventBlock).returning();
    return newEventBlock;
  }

  async getEventBlocks(): Promise<EventBlock[]> {
    return await db
      .select()
      .from(eventBlocks)
      .orderBy(desc(eventBlocks.startTime));
  }

  async getConflictingEventBlocks(startTime: Date, endTime: Date): Promise<EventBlock[]> {
    return await db
      .select()
      .from(eventBlocks)
      .where(
        or(
          and(
            lte(eventBlocks.startTime, startTime),
            gte(eventBlocks.endTime, startTime)
          ),
          and(
            lte(eventBlocks.startTime, endTime),
            gte(eventBlocks.endTime, endTime)
          ),
          and(
            gte(eventBlocks.startTime, startTime),
            lte(eventBlocks.endTime, endTime)
          )
        )
      );
  }
}

export const storage = new DatabaseStorage();
