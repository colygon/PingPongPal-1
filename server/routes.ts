import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertBookingSchema, insertMatchSchema, insertChallengeSchema, insertCoworkerRequestSchema, insertEventBlockSchema } from "@shared/schema";
import { z } from "zod";
import QRCode from 'qrcode';

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active WebSocket connections
  const activeConnections = new Set<WebSocket>();
  
  wss.on('connection', (ws) => {
    activeConnections.add(ws);
    
    ws.on('close', () => {
      activeConnections.delete(ws);
    });
  });
  
  // Broadcast function for real-time updates
  function broadcast(data: any) {
    const message = JSON.stringify(data);
    activeConnections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Booking routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookingData = insertBookingSchema.parse({ ...req.body, userId });
      
      // Check for conflicting event blocks
      const conflicts = await storage.getConflictingEventBlocks(
        new Date(bookingData.startTime),
        new Date(bookingData.endTime)
      );
      
      if (conflicts.length > 0) {
        return res.status(400).json({ message: "Time slot unavailable due to event block" });
      }
      
      // Generate QR code for the booking
      const qrData = `ping-pong-booking:${Date.now()}`;
      const qrCode = await QRCode.toDataURL(qrData);
      
      const booking = await storage.createBooking({ ...bookingData, qrCode });
      
      // Award booking point
      await storage.updateUserStats(userId, true, 1);
      
      broadcast({ type: 'booking_created', booking });
      
      res.json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(400).json({ message: "Failed to create booking" });
    }
  });

  app.get('/api/bookings/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getBookingsByUser(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get('/api/bookings/range', async (req, res) => {
    try {
      const { startTime, endTime } = req.query;
      const bookings = await storage.getBookingsByTimeRange(
        new Date(startTime as string),
        new Date(endTime as string)
      );
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings by range:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.patch('/api/bookings/:id/status', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      await storage.updateBookingStatus(id, status);
      broadcast({ type: 'booking_updated', id, status });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating booking status:", error);
      res.status(500).json({ message: "Failed to update booking" });
    }
  });

  // Match routes
  app.post('/api/matches', isAuthenticated, async (req: any, res) => {
    try {
      const matchData = insertMatchSchema.parse(req.body);
      
      // Calculate points based on score difference
      const scoreDiff = (matchData.winnerScore || 0) - (matchData.loserScore || 0);
      const pointsAwarded = Math.max(10, Math.min(50, 25 + (scoreDiff * 2)));
      
      const match = await storage.createMatch({ ...matchData, pointsAwarded });
      
      broadcast({ type: 'match_created', match });
      
      res.json(match);
    } catch (error) {
      console.error("Error creating match:", error);
      res.status(400).json({ message: "Failed to create match" });
    }
  });

  app.get('/api/matches/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const matches = await storage.getMatchesByUser(userId);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching user matches:", error);
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  app.get('/api/matches/recent', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const matches = await storage.getRecentMatches(limit);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching recent matches:", error);
      res.status(500).json({ message: "Failed to fetch recent matches" });
    }
  });

  app.post('/api/matches/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      await storage.approveMatch(id, userId);
      
      broadcast({ type: 'match_approved', matchId: id });
      broadcast({ type: 'leaderboard_updated' });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error approving match:", error);
      res.status(500).json({ message: "Failed to approve match" });
    }
  });

  app.post('/api/matches/:id/dispute', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      await storage.disputeMatch(id, userId);
      
      broadcast({ type: 'match_disputed', matchId: id });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error disputing match:", error);
      res.status(500).json({ message: "Failed to dispute match" });
    }
  });

  // Challenge routes
  app.post('/api/challenges', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const challengeData = insertChallengeSchema.parse({ ...req.body, challengerId: userId });
      
      const challenge = await storage.createChallenge(challengeData);
      
      broadcast({ type: 'challenge_created', challenge });
      
      res.json(challenge);
    } catch (error) {
      console.error("Error creating challenge:", error);
      res.status(400).json({ message: "Failed to create challenge" });
    }
  });

  app.get('/api/challenges/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const challenges = await storage.getChallengesByUser(userId);
      res.json(challenges);
    } catch (error) {
      console.error("Error fetching challenges:", error);
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.post('/api/challenges/:id/respond', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      await storage.respondToChallenge(id, status);
      
      broadcast({ type: 'challenge_responded', challengeId: id, status });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error responding to challenge:", error);
      res.status(500).json({ message: "Failed to respond to challenge" });
    }
  });

  // Coworker request routes
  app.post('/api/coworker-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const requestData = insertCoworkerRequestSchema.parse({ ...req.body, requesterId: userId });
      
      const request = await storage.createCoworkerRequest(requestData);
      
      broadcast({ type: 'coworker_request_created', request });
      
      res.json(request);
    } catch (error) {
      console.error("Error creating coworker request:", error);
      res.status(400).json({ message: "Failed to create coworker request" });
    }
  });

  app.get('/api/coworker-requests', async (req, res) => {
    try {
      const requests = await storage.getActiveCoworkerRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching coworker requests:", error);
      res.status(500).json({ message: "Failed to fetch coworker requests" });
    }
  });

  app.post('/api/coworker-requests/:id/deactivate', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      
      await storage.deactivateCoworkerRequest(id);
      
      broadcast({ type: 'coworker_request_deactivated', requestId: id });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deactivating coworker request:", error);
      res.status(500).json({ message: "Failed to deactivate request" });
    }
  });

  // Leaderboard routes
  app.get('/api/leaderboard', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Event block routes (admin only - simplified for MVP)
  app.post('/api/event-blocks', isAuthenticated, async (req, res) => {
    try {
      const eventBlockData = insertEventBlockSchema.parse(req.body);
      
      const eventBlock = await storage.createEventBlock(eventBlockData);
      
      broadcast({ type: 'event_block_created', eventBlock });
      
      res.json(eventBlock);
    } catch (error) {
      console.error("Error creating event block:", error);
      res.status(400).json({ message: "Failed to create event block" });
    }
  });

  app.get('/api/event-blocks', async (req, res) => {
    try {
      const eventBlocks = await storage.getEventBlocks();
      res.json(eventBlocks);
    } catch (error) {
      console.error("Error fetching event blocks:", error);
      res.status(500).json({ message: "Failed to fetch event blocks" });
    }
  });

  // QR code generation
  app.get('/api/qr-code/table', async (req, res) => {
    try {
      const data = `ping-pong-table:${Date.now()}`;
      const qrCodeDataURL = await QRCode.toDataURL(data, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      
      res.json({ qrCode: qrCodeDataURL, data });
    } catch (error) {
      console.error("Error generating QR code:", error);
      res.status(500).json({ message: "Failed to generate QR code" });
    }
  });

  return httpServer;
}
