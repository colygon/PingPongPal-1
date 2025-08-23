import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import BookingInterface from "@/components/BookingInterface";
import PlayerChallenge from "@/components/PlayerChallenge";
import QRCodeScanner from "@/components/QRCodeScanner";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Users, Calendar, Trophy, Zap } from "lucide-react";

export default function Home() {
  const { toast } = useToast();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { lastMessage } = useWebSocket();

  // Fetch user stats
  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/auth/user'],
    enabled: isAuthenticated && !isLoading,
    retry: false,
  });

  // Fetch recent matches
  const { data: recentMatches, refetch: refetchMatches } = useQuery({
    queryKey: ['/api/matches/recent'],
    retry: false,
  });

  // Fetch leaderboard
  const { data: leaderboard, refetch: refetchLeaderboard } = useQuery({
    queryKey: ['/api/leaderboard'],
    retry: false,
  });

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Handle WebSocket messages for real-time updates
  useEffect(() => {
    if (lastMessage) {
      try {
        const data = JSON.parse(lastMessage.data);
        
        switch (data.type) {
          case 'match_approved':
          case 'match_created':
            refetchMatches();
            break;
          case 'leaderboard_updated':
            refetchLeaderboard();
            break;
          default:
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    }
  }, [lastMessage, refetchMatches, refetchLeaderboard]);

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-navy via-space-gray to-dark-navy flex items-center justify-center">
        <div className="animate-spin w-16 h-16 border-4 border-electric-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-navy via-space-gray to-dark-navy text-white">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-neon-orange/20 via-electric-blue/20 to-cyber-purple/20"></div>
        <nav className="relative z-10 container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-neon-orange to-electric-blue rounded-xl flex items-center justify-center animate-float">
              <i className="fas fa-building text-white text-xl"></i>
            </div>
            <h1 className="font-orbitron font-bold text-2xl bg-gradient-to-r from-neon-orange via-electric-blue to-neon-green bg-clip-text text-transparent">
              MeetSpace Pro
            </h1>
          </div>
          
          <div className="flex items-center space-x-6">
            <nav className="hidden md:flex items-center space-x-4">
              <Button 
                variant="ghost" 
                className="text-white hover:text-electric-blue transition-colors"
                data-testid="nav-leaderboard"
                onClick={() => window.location.href = '/leaderboard'}
              >
                <Trophy className="mr-2 h-4 w-4" />Leaderboard
              </Button>
              <Button 
                variant="ghost" 
                className="text-white hover:text-electric-blue transition-colors"
                data-testid="nav-profile"
                onClick={() => window.location.href = '/profile'}
              >
                Profile
              </Button>
            </nav>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-semibold" data-testid="user-name">
                  {userStats?.firstName || userStats?.email || 'Player'}
                </p>
                <p className="text-xs text-yellow-400 font-orbitron" data-testid="user-points">
                  ⚡ {userStats?.points || 0} pts
                </p>
              </div>
              {userStats?.profileImageUrl && (
                <img 
                  src={userStats.profileImageUrl} 
                  alt="Profile" 
                  className="w-10 h-10 rounded-full border-2 border-electric-blue object-cover" 
                  data-testid="user-avatar"
                />
              )}
              <Button
                onClick={() => window.location.href = '/api/logout'}
                variant="outline"
                size="sm"
                className="border-red-500 text-red-400 hover:bg-red-500/10"
                data-testid="logout-button"
              >
                Logout
              </Button>
            </div>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Quick Actions */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card-3d glass-effect rounded-2xl p-6 text-center hover:animate-glow cursor-pointer transition-all duration-300" data-testid="quick-book-card">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-orange to-electric-blue rounded-full mx-auto mb-4 flex items-center justify-center text-2xl">
              <Calendar className="h-8 w-8" />
            </div>
            <h3 className="font-orbitron font-bold text-lg mb-2 text-neon-orange animate-pulse-neon">Quick Book</h3>
            <p className="text-gray-300 text-sm">Reserve room now</p>
          </div>
          
          <div className="card-3d glass-effect rounded-2xl p-6 text-center hover:animate-glow cursor-pointer transition-all duration-300" data-testid="challenge-card">
            <div className="w-16 h-16 bg-gradient-to-br from-cyber-purple to-neon-green rounded-full mx-auto mb-4 flex items-center justify-center text-2xl">
              <i className="fas fa-envelope"></i>
            </div>
            <h3 className="font-orbitron font-bold text-lg mb-2 text-cyber-purple animate-pulse-neon">Invite</h3>
            <p className="text-gray-300 text-sm">Invite someone</p>
          </div>
          
          <div className="card-3d glass-effect rounded-2xl p-6 text-center hover:animate-glow cursor-pointer transition-all duration-300" data-testid="find-coworker-card">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-electric-blue rounded-full mx-auto mb-4 flex items-center justify-center text-2xl">
              <Users className="h-8 w-8" />
            </div>
            <h3 className="font-orbitron font-bold text-lg mb-2 text-neon-green animate-pulse-neon">Find Coworker</h3>
            <p className="text-gray-300 text-sm">Share a room</p>
          </div>
          
          <div className="card-3d glass-effect rounded-2xl p-6 text-center hover:animate-glow cursor-pointer transition-all duration-300" data-testid="scan-qr-card">
            <div className="w-16 h-16 bg-gradient-to-br from-electric-blue to-neon-orange rounded-full mx-auto mb-4 flex items-center justify-center text-2xl">
              <i className="fas fa-qrcode"></i>
            </div>
            <h3 className="font-orbitron font-bold text-lg mb-2 text-electric-blue animate-pulse-neon">Scan QR</h3>
            <p className="text-gray-300 text-sm">Room-side booking</p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            <BookingInterface />
            <PlayerChallenge />
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Leaderboard Preview */}
            <div className="neon-border rounded-2xl p-6 glass-effect">
              <h2 className="font-orbitron font-bold text-xl mb-6 bg-gradient-to-r from-neon-green to-electric-blue bg-clip-text text-transparent">
                <Trophy className="inline mr-3 h-6 w-6" />
                Top Users
              </h2>
              
              <div className="space-y-3">
                {leaderboard?.slice(0, 5).map((player: any, index: number) => (
                  <div key={player.id} className="flex items-center p-3 rounded-xl bg-gradient-to-r from-neon-orange/20 to-electric-blue/20 border border-neon-orange/30" data-testid={`leaderboard-player-${index}`}>
                    <div className="w-8 h-8 rounded-full bg-neon-orange flex items-center justify-center font-orbitron font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="ml-3 flex-1">
                      <div className="font-semibold text-neon-orange">{player.firstName || player.email}</div>
                      <div className="text-xs text-gray-400">{player.totalBookings || 0} bookings • {player.sharedBookings || 0} shared • {player.points}pts</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-orbitron font-bold text-neon-green">
                        {player.totalBookings > 0 ? Math.round((player.sharedBookings / player.totalBookings) * 100) : 0}%
                      </div>
                      <div className="text-xs text-gray-400">Share Rate</div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button 
                className="w-full mt-4 py-2 rounded-lg bg-space-gray border border-gray-600 hover:border-electric-blue hover:bg-electric-blue/10 transition-all duration-300"
                onClick={() => window.location.href = '/leaderboard'}
                data-testid="view-full-rankings-button"
              >
                <Trophy className="mr-2 h-4 w-4" />
                View Full Rankings
              </Button>
            </div>
            
            {/* QR Code Display */}
            <QRCodeScanner />
          </div>
        </div>

        {/* Recent Matches */}
        <section className="neon-border rounded-2xl p-6 glass-effect">
          <h2 className="font-orbitron font-bold text-2xl mb-6 bg-gradient-to-r from-neon-green to-cyber-purple bg-clip-text text-transparent">
            <i className="fas fa-history mr-3"></i>Recent Meetings
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentMatches?.slice(0, 6).map((match: any) => (
              <div key={match.id} className="card-3d bg-space-gray rounded-xl p-4 hover:bg-gray-700/50 transition-all duration-300" data-testid={`recent-match-${match.id}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-gray-400 font-orbitron">
                    {new Date(match.createdAt).toLocaleDateString()}
                  </span>
                  <span className="px-2 py-1 rounded-full bg-neon-green/20 text-neon-green text-xs font-semibold">
                    {match.gameType === 'single' ? 'Solo' : 'Shared'}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="font-semibold text-neon-orange">Organizer</div>
                    <div className="text-2xl font-orbitron font-bold text-neon-green">{match.winnerScore || 1}</div>
                  </div>
                  <div className="text-gray-500 font-orbitron text-xl">&</div>
                  <div className="text-center">
                    <div className="font-semibold text-gray-300">Attendees</div>
                    <div className="text-2xl font-orbitron font-bold text-gray-400">{match.loserScore || 0}</div>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-600 flex justify-between items-center">
                  <span className="text-xs text-gray-400">Points Awarded</span>
                  <span className="text-neon-green font-semibold">+{match.pointsAwarded}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-space-gray border-t border-gray-700 p-4" data-testid="mobile-nav">
        <div className="flex justify-around">
          <button className="flex flex-col items-center space-y-1 text-neon-orange">
            <i className="fas fa-home text-xl"></i>
            <span className="text-xs">Home</span>
          </button>
          <button 
            className="flex flex-col items-center space-y-1 text-gray-400"
            onClick={() => window.location.href = '/leaderboard'}
          >
            <Trophy className="h-5 w-5" />
            <span className="text-xs">Rank</span>
          </button>
          <button 
            className="flex flex-col items-center space-y-1 text-gray-400"
            onClick={() => window.location.href = '/profile'}
          >
            <i className="fas fa-user text-xl"></i>
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
