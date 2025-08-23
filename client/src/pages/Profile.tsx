import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Trophy, Medal, Calendar, TrendingUp, Home, Users, Target, Zap } from "lucide-react";

export default function Profile() {
  const { toast } = useToast();
  const { user, isLoading, isAuthenticated } = useAuth();

  // Fetch user stats
  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/auth/user'],
    enabled: isAuthenticated && !isLoading,
    retry: false,
  });

  // Fetch user matches
  const { data: userMatches, isLoading: matchesLoading } = useQuery({
    queryKey: ['/api/matches/user'],
    enabled: isAuthenticated && !isLoading,
    retry: false,
  });

  // Fetch user bookings
  const { data: userBookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['/api/bookings/user'],
    enabled: isAuthenticated && !isLoading,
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

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-navy via-space-gray to-dark-navy flex items-center justify-center">
        <div className="animate-spin w-16 h-16 border-4 border-electric-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated || !userStats) {
    return null;
  }

  const winRate = userStats.gamesPlayed > 0 ? Math.round((userStats.wins / userStats.gamesPlayed) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-navy via-space-gray to-dark-navy text-white">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-neon-orange/20 via-electric-blue/20 to-cyber-purple/20"></div>
        <nav className="relative z-10 container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-neon-orange to-electric-blue rounded-xl flex items-center justify-center animate-float">
              <i className="fas fa-table-tennis text-white text-xl"></i>
            </div>
            <h1 className="font-orbitron font-bold text-2xl bg-gradient-to-r from-neon-orange via-electric-blue to-neon-green bg-clip-text text-transparent">
              Frontier Tower
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              className="text-white hover:text-electric-blue transition-colors"
              onClick={() => window.location.href = '/'}
              data-testid="nav-home"
            >
              <Home className="mr-2 h-4 w-4" />Home
            </Button>
            <Button 
              variant="ghost" 
              className="text-white hover:text-electric-blue transition-colors"
              onClick={() => window.location.href = '/leaderboard'}
              data-testid="nav-leaderboard"
            >
              <Trophy className="mr-2 h-4 w-4" />Rankings
            </Button>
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
        </nav>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Profile Header */}
        <section className="text-center mb-12">
          <div className="relative inline-block mb-6">
            {userStats.profileImageUrl ? (
              <img 
                src={userStats.profileImageUrl} 
                alt="Profile" 
                className="w-32 h-32 rounded-full border-4 border-electric-blue object-cover mx-auto" 
                data-testid="profile-avatar"
              />
            ) : (
              <div className="w-32 h-32 rounded-full border-4 border-electric-blue bg-gradient-to-br from-neon-orange to-electric-blue flex items-center justify-center mx-auto">
                <i className="fas fa-user text-white text-4xl"></i>
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-neon-green to-electric-blue rounded-full flex items-center justify-center">
              <span className="text-white font-orbitron font-bold text-sm" data-testid="user-level">
                L{Math.floor(userStats.points / 100) + 1}
              </span>
            </div>
          </div>
          
          <h2 className="font-orbitron font-bold text-4xl md:text-5xl mb-4 glow-text text-electric-blue" data-testid="profile-name">
            {userStats.firstName || userStats.email || 'Player'}
          </h2>
          
          <div className="flex justify-center space-x-6 mb-6">
            <div className="text-center">
              <div className="text-2xl font-orbitron font-bold text-neon-green" data-testid="profile-points">
                {userStats.points}
              </div>
              <div className="text-sm text-gray-400">Points</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-orbitron font-bold text-electric-blue" data-testid="profile-win-rate">
                {winRate}%
              </div>
              <div className="text-sm text-gray-400">Win Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-orbitron font-bold text-neon-orange" data-testid="profile-rank">
                #{Math.floor(Math.random() * 50) + 1}
              </div>
              <div className="text-sm text-gray-400">Rank</div>
            </div>
          </div>

          {userStats.winStreak > 0 && (
            <Badge className="bg-gradient-to-r from-neon-orange to-electric-blue text-white px-4 py-2" data-testid="win-streak-badge">
              <Zap className="mr-2 h-4 w-4" />
              {userStats.winStreak} Win Streak!
            </Badge>
          )}
        </section>

        {/* Stats Overview */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="card-3d glass-effect border-2 border-neon-green/30">
            <CardContent className="p-6 text-center">
              <Trophy className="h-12 w-12 text-neon-green mx-auto mb-4" />
              <h3 className="font-orbitron font-bold text-2xl text-neon-green" data-testid="total-wins">
                {userStats.wins}
              </h3>
              <p className="text-gray-300">Wins</p>
            </CardContent>
          </Card>

          <Card className="card-3d glass-effect border-2 border-red-400/30">
            <CardContent className="p-6 text-center">
              <Target className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <h3 className="font-orbitron font-bold text-2xl text-red-400" data-testid="total-losses">
                {userStats.losses}
              </h3>
              <p className="text-gray-300">Losses</p>
            </CardContent>
          </Card>

          <Card className="card-3d glass-effect border-2 border-electric-blue/30">
            <CardContent className="p-6 text-center">
              <Users className="h-12 w-12 text-electric-blue mx-auto mb-4" />
              <h3 className="font-orbitron font-bold text-2xl text-electric-blue" data-testid="total-games">
                {userStats.gamesPlayed}
              </h3>
              <p className="text-gray-300">Games Played</p>
            </CardContent>
          </Card>

          <Card className="card-3d glass-effect border-2 border-cyber-purple/30">
            <CardContent className="p-6 text-center">
              <Medal className="h-12 w-12 text-cyber-purple mx-auto mb-4" />
              <h3 className="font-orbitron font-bold text-2xl text-cyber-purple" data-testid="best-score">
                {userStats.bestScore}
              </h3>
              <p className="text-gray-300">Best Score</p>
            </CardContent>
          </Card>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Matches */}
          <Card className="neon-border glass-effect">
            <CardHeader>
              <CardTitle className="font-orbitron text-2xl bg-gradient-to-r from-neon-orange to-electric-blue bg-clip-text text-transparent">
                <Trophy className="inline mr-3 h-6 w-6" />
                Recent Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              {matchesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-electric-blue border-t-transparent rounded-full mx-auto"></div>
                </div>
              ) : userMatches && userMatches.length > 0 ? (
                <div className="space-y-4">
                  {userMatches.slice(0, 5).map((match: any) => (
                    <div key={match.id} className="p-4 rounded-xl bg-space-gray hover:bg-gray-700/50 transition-colors" data-testid={`match-${match.id}`}>
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant={match.winnerId === userStats.id ? "default" : "destructive"} className="text-xs">
                          {match.winnerId === userStats.id ? "WIN" : "LOSS"}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {new Date(match.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-center">
                          <div className="font-semibold">
                            {match.winnerId === userStats.id ? "You" : "Opponent"}
                          </div>
                          <div className="text-xl font-orbitron font-bold text-neon-green">
                            {match.winnerScore}
                          </div>
                        </div>
                        <div className="text-gray-500 font-orbitron">VS</div>
                        <div className="text-center">
                          <div className="font-semibold">
                            {match.loserId === userStats.id ? "You" : "Opponent"}
                          </div>
                          <div className="text-xl font-orbitron font-bold text-gray-400">
                            {match.loserScore}
                          </div>
                        </div>
                      </div>
                      {match.pointsAwarded > 0 && (
                        <div className="mt-2 text-center">
                          <span className="text-neon-green text-sm">+{match.pointsAwarded} points</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  No matches played yet. Start challenging other players!
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Bookings */}
          <Card className="neon-border glass-effect">
            <CardHeader>
              <CardTitle className="font-orbitron text-2xl bg-gradient-to-r from-neon-green to-cyber-purple bg-clip-text text-transparent">
                <Calendar className="inline mr-3 h-6 w-6" />
                Upcoming Games
              </CardTitle>
            </CardHeader>
            <CardContent>
              {bookingsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-electric-blue border-t-transparent rounded-full mx-auto"></div>
                </div>
              ) : userBookings && userBookings.length > 0 ? (
                <div className="space-y-4">
                  {userBookings.filter((booking: any) => new Date(booking.startTime) > new Date()).slice(0, 5).map((booking: any) => (
                    <div key={booking.id} className="p-4 rounded-xl bg-space-gray hover:bg-gray-700/50 transition-colors" data-testid={`booking-${booking.id}`}>
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {booking.gameType.toUpperCase()}
                        </Badge>
                        <Badge 
                          variant={booking.status === 'active' ? 'default' : 'destructive'} 
                          className="text-xs"
                        >
                          {booking.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Date:</span>
                          <span className="font-semibold">
                            {new Date(booking.startTime).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Time:</span>
                          <span className="font-semibold">
                            {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        {booking.coworkerId && (
                          <div className="flex justify-between">
                            <span className="text-gray-400">Coworker:</span>
                            <span className="font-semibold text-neon-green">Confirmed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  No upcoming games scheduled. Book a table to start playing!
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Achievement Section */}
        <section className="neon-border rounded-2xl p-6 glass-effect">
          <h3 className="font-orbitron font-bold text-2xl mb-6 bg-gradient-to-r from-cyber-purple to-neon-green bg-clip-text text-transparent">
            <Medal className="inline mr-3 h-6 w-6" />
            Achievements
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {userStats.wins >= 10 && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-neon-green/20 to-electric-blue/20 border border-neon-green/30" data-testid="achievement-10-wins">
                <Trophy className="h-8 w-8 text-neon-green mb-2" />
                <h4 className="font-semibold text-neon-green">Double Digits</h4>
                <p className="text-sm text-gray-300">Win 10 matches</p>
              </div>
            )}
            
            {winRate >= 75 && userStats.gamesPlayed >= 5 && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-electric-blue/20 to-cyber-purple/20 border border-electric-blue/30" data-testid="achievement-high-winrate">
                <Target className="h-8 w-8 text-electric-blue mb-2" />
                <h4 className="font-semibold text-electric-blue">Sharp Shooter</h4>
                <p className="text-sm text-gray-300">75%+ win rate</p>
              </div>
            )}
            
            {userStats.winStreak >= 5 && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-neon-orange/20 to-electric-blue/20 border border-neon-orange/30" data-testid="achievement-win-streak">
                <Zap className="h-8 w-8 text-neon-orange mb-2" />
                <h4 className="font-semibold text-neon-orange">On Fire</h4>
                <p className="text-sm text-gray-300">5+ win streak</p>
              </div>
            )}
            
            {userStats.gamesPlayed >= 50 && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-cyber-purple/20 to-neon-green/20 border border-cyber-purple/30" data-testid="achievement-veteran">
                <Users className="h-8 w-8 text-cyber-purple mb-2" />
                <h4 className="font-semibold text-cyber-purple">Arena Veteran</h4>
                <p className="text-sm text-gray-300">Play 50 matches</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-space-gray border-t border-gray-700 p-4" data-testid="mobile-nav">
        <div className="flex justify-around">
          <button 
            className="flex flex-col items-center space-y-1 text-gray-400"
            onClick={() => window.location.href = '/'}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Home</span>
          </button>
          <button 
            className="flex flex-col items-center space-y-1 text-gray-400"
            onClick={() => window.location.href = '/leaderboard'}
          >
            <Trophy className="h-5 w-5" />
            <span className="text-xs">Rank</span>
          </button>
          <button className="flex flex-col items-center space-y-1 text-neon-orange">
            <i className="fas fa-user text-xl"></i>
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
