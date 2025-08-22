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
  wins: integer("wins").default(0),
  losses: integer("losses").default(0),
  gamesPlayed: integer("games_played").default(0),
  winStreak: integer("win_streak").default(0),
  bestScore: varchar("best_score").default("0-0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Game types enum
export const gameTypeEnum = pgEnum('game_type', ['singles', 'doubles']);

// Match status enum
export const matchStatusEnum = pgEnum('match_status', ['pending', 'approved', 'disputed', 'cancelled']);

// Booking status enum
export const bookingStatusEnum = pgEnum('booking_status', ['active', 'completed', 'cancelled']);

// Table bookings
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  gameType: gameTypeEnum("game_type").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: bookingStatusEnum("status").default('active'),
  partnerId: varchar("partner_id").references(() => users.id),
  opponents: text("opponents").array(), // For doubles matches
  qrCode: varchar("qr_code"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Matches/Games
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id),
  gameType: gameTypeEnum("game_type").notNull(),
  winnerId: varchar("winner_id").notNull().references(() => users.id),
  loserId: varchar("loser_id").notNull().references(() => users.id),
  winnerScore: integer("winner_score").notNull(),
  loserScore: integer("loser_score").notNull(),
  pointsAwarded: integer("points_awarded").default(0),
  status: matchStatusEnum("status").default('pending'),
  winnerPartnerId: varchar("winner_partner_id").references(() => users.id), // For doubles
  loserPartnerId: varchar("loser_partner_id").references(() => users.id), // For doubles
  createdAt: timestamp("created_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
});

// Player challenges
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

// Partner requests for doubles
export const partnerRequests = pgTable("partner_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").notNull().references(() => users.id),
  gameType: gameTypeEnum("game_type").default('doubles'),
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
  partnerRequests: many(partnerRequests),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  partner: one(users, {
    fields: [bookings.partnerId],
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
  winnerPartner: one(users, {
    fields: [matches.winnerPartnerId],
    references: [users.id],
  }),
  loserPartner: one(users, {
    fields: [matches.loserPartnerId],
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

export const partnerRequestsRelations = relations(partnerRequests, ({ one }) => ({
  requester: one(users, {
    fields: [partnerRequests.requesterId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  points: true,
  wins: true,
  losses: true,
  gamesPlayed: true,
  winStreak: true,
  bestScore: true,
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

export const insertPartnerRequestSchema = createInsertSchema(partnerRequests).omit({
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
export type InsertPartnerRequest = z.infer<typeof insertPartnerRequestSchema>;
export type PartnerRequest = typeof partnerRequests.$inferSelect;
export type InsertEventBlock = z.infer<typeof insertEventBlockSchema>;
export type EventBlock = typeof eventBlocks.$inferSelect;
