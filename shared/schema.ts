import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  text,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  points: integer("points").default(0),
  totalBookings: integer("total_bookings").default(0),
  sharedBookings: integer("shared_bookings").default(0),
  meetingsOrganized: integer("meetings_organized").default(0),
  meetingsAttended: integer("meetings_attended").default(0),
  sharingStreak: integer("sharing_streak").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Room booking types enum (keeping game_type for compatibility)
export const gameTypeEnum = pgEnum('game_type', ['single', 'shared']);

// Match status enum
export const matchStatusEnum = pgEnum('match_status', ['pending', 'approved', 'disputed', 'cancelled']);

// Booking status enum
export const bookingStatusEnum = pgEnum('booking_status', ['active', 'completed', 'cancelled']);

// Meeting room bookings
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  gameType: gameTypeEnum("game_type").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: bookingStatusEnum("status").default('active'),
  coworkerId: varchar("coworker_id").references(() => users.id),
  opponents: text("opponents").array(), // For shared rooms
  qrCode: varchar("qr_code"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Meeting/Collaboration records
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id),
  gameType: gameTypeEnum("game_type").notNull(),
  winnerId: varchar("winner_id").notNull().references(() => users.id),
  loserId: varchar("loser_id").references(() => users.id),
  winnerScore: integer("winner_score").notNull().default(0),
  loserScore: integer("loser_score").notNull().default(0),
  pointsAwarded: integer("points_awarded").default(0),
  status: matchStatusEnum("status").default('pending'),
  winnerCoworkerId: varchar("winner_coworker_id").references(() => users.id), // For shared rooms
  loserCoworkerId: varchar("loser_coworker_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
});

// Meeting invitations
export const challenges = pgTable("challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  challengerId: varchar("challenger_id").notNull().references(() => users.id),
  challengedId: varchar("challenged_id").notNull().references(() => users.id),
  gameType: gameTypeEnum("game_type").notNull(),
  message: text("message"),
  status: varchar("status").default('pending'), // pending, accepted, declined, cancelled
  proposedTime: timestamp("proposed_time"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Room sharing requests
export const coworkerRequests = pgTable("coworker_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").notNull().references(() => users.id),
  gameType: gameTypeEnum("game_type").default('shared'),
  message: text("message"),
  isActive: boolean("is_active").default(true),
  preferredTime: timestamp("preferred_time"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Event blocks (admin controlled)
export const eventBlocks = pgTable("event_blocks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
  wonMatches: many(matches, { relationName: "winner" }),
  lostMatches: many(matches, { relationName: "loser" }),
  sentChallenges: many(challenges, { relationName: "challenger" }),
  receivedChallenges: many(challenges, { relationName: "challenged" }),
  coworkerRequests: many(coworkerRequests),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  coworker: one(users, {
    fields: [bookings.coworkerId],
    references: [users.id],
  }),
  matches: many(matches),
}));

export const matchesRelations = relations(matches, ({ one }) => ({
  booking: one(bookings, {
    fields: [matches.bookingId],
    references: [bookings.id],
  }),
  winner: one(users, {
    fields: [matches.winnerId],
    references: [users.id],
    relationName: "winner",
  }),
  loser: one(users, {
    fields: [matches.loserId],
    references: [users.id],
    relationName: "loser",
  }),
  winnerCoworker: one(users, {
    fields: [matches.winnerCoworkerId],
    references: [users.id],
  }),
  loserCoworker: one(users, {
    fields: [matches.loserCoworkerId],
    references: [users.id],
  }),
}));

export const challengesRelations = relations(challenges, ({ one }) => ({
  challenger: one(users, {
    fields: [challenges.challengerId],
    references: [users.id],
    relationName: "challenger",
  }),
  challenged: one(users, {
    fields: [challenges.challengedId],
    references: [users.id],
    relationName: "challenged",
  }),
}));

export const coworkerRequestsRelations = relations(coworkerRequests, ({ one }) => ({
  requester: one(users, {
    fields: [coworkerRequests.requesterId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  points: true,
  totalBookings: true,
  sharedBookings: true,
  meetingsOrganized: true,
  meetingsAttended: true,
  sharingStreak: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
  approvedAt: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  createdAt: true,
});

export const insertCoworkerRequestSchema = createInsertSchema(coworkerRequests).omit({
  id: true,
  createdAt: true,
});

export const insertEventBlockSchema = createInsertSchema(eventBlocks).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Challenge = typeof challenges.$inferSelect;
export type InsertCoworkerRequest = z.infer<typeof insertCoworkerRequestSchema>;
export type CoworkerRequest = typeof coworkerRequests.$inferSelect;
export type InsertEventBlock = z.infer<typeof insertEventBlockSchema>;
export type EventBlock = typeof eventBlocks.$inferSelect;
