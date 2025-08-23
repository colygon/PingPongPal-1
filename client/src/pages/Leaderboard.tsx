import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Trophy, Medal, Award, Home, User } from "lucide-react";

export default function Leaderboard() {
  const { toast } = useToast();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { lastMessage } = useWebSocket();

  // Fetch leaderboard data
  const { data: leaderboard, refetch: refetchLeaderboard, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['/api/leaderboard', { limit: 50 }],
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

  // Handle WebSocket messages for real-time updates
  useEffect(() => {
    if (lastMessage) {
      try {
        const data = JSON.parse(lastMessage.data);
        if (data.type === 'leaderboard_updated') {
          refetchLeaderboard();
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    }
  }, [lastMessage, refetchLeaderboard]);

  if (isLoading || leaderboardLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-navy via-space-gray to-dark-navy flex items-center justify-center">
        <div className="animate-spin w-16 h-16 border-4 border-electric-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-8 w-8 text-yellow-400" />;
      case 2:
        return <Medal className="h-8 w-8 text-gray-300" />;
      case 3:
        return <Award className="h-8 w-8 text-amber-600" />;
      default:
        return <span className="text-2xl font-orbitron font-bold text-electric-blue">#{rank}</span>;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400/20 to-neon-orange/20 border-yellow-400/50";
      case 2:
        return "bg-gradient-to-r from-gray-300/20 to-electric-blue/20 border-gray-300/50";
      case 3:
        return "bg-gradient-to-r from-amber-600/20 to-neon-green/20 border-amber-600/50";
      default:
        return "bg-gradient-to-r from-electric-blue/10 to-cyber-purple/10 border-gray-600/50";
    }
  };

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
              onClick={() => window.location.href = '/profile'}
              data-testid="nav-profile"
            >
              <User className="mr-2 h-4 w-4" />Profile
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

      <main className="container mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="text-center mb-12">
          <h2 className="font-orbitron font-bold text-5xl md:text-6xl mb-4 glow-text text-electric-blue" data-testid="page-title">
            LEADERBOARD
          </h2>
          <p className="text-xl text-gray-300">Champions of the Tower</p>
        </div>

        {/* Top 3 Podium */}
        {leaderboard && leaderboard.length >= 3 && (
          <section className="mb-12">
            <div className="flex items-end justify-center space-x-8 mb-8">
              {/* 2nd Place */}
              <Card className={`card-3d w-64 ${getRankStyle(2)} border-2`} data-testid="podium-second">
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4">
                    {getRankIcon(2)}
                  </div>
                  <CardTitle className="text-xl font-orbitron text-electric-blue">
                    {leaderboard[1]?.firstName || leaderboard[1]?.email || 'Player 2'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="text-3xl font-orbitron font-bold text-electric-blue mb-2">
                    {leaderboard[1]?.points || 0}
                  </div>
                  <div className="text-sm text-gray-300">
                    {leaderboard[1]?.wins || 0}W • {leaderboard[1]?.losses || 0}L
                  </div>
                </CardContent>
              </Card>

              {/* 1st Place */}
              <Card className={`card-3d w-72 transform scale-110 ${getRankStyle(1)} border-2`} data-testid="podium-first">
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4">
                    {getRankIcon(1)}
                  </div>
                  <CardTitle className="text-2xl font-orbitron text-yellow-400">
                    {leaderboard[0]?.firstName || leaderboard[0]?.email || 'Champion'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="text-4xl font-orbitron font-bold text-yellow-400 mb-2">
                    {leaderboard[0]?.points || 0}
                  </div>
                  <div className="text-sm text-gray-300">
                    {leaderboard[0]?.wins || 0}W • {leaderboard[0]?.losses || 0}L
                  </div>
                  <div className="mt-2 px-3 py-1 bg-yellow-400/20 rounded-full text-xs font-semibold text-yellow-400">
                    CHAMPION
                  </div>
                </CardContent>
              </Card>

              {/* 3rd Place */}
              <Card className={`card-3d w-64 ${getRankStyle(3)} border-2`} data-testid="podium-third">
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4">
                    {getRankIcon(3)}
                  </div>
                  <CardTitle className="text-xl font-orbitron text-amber-600">
                    {leaderboard[2]?.firstName || leaderboard[2]?.email || 'Player 3'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="text-3xl font-orbitron font-bold text-amber-600 mb-2">
                    {leaderboard[2]?.points || 0}
                  </div>
                  <div className="text-sm text-gray-300">
                    {leaderboard[2]?.wins || 0}W • {leaderboard[2]?.losses || 0}L
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* Full Leaderboard */}
        <section className="neon-border rounded-2xl p-6 glass-effect">
          <h3 className="font-orbitron font-bold text-2xl mb-6 bg-gradient-to-r from-neon-green to-electric-blue bg-clip-text text-transparent">
            Complete Rankings
          </h3>
          
          <div className="space-y-3">
            {leaderboard?.map((player: any, index: number) => {
              const rank = index + 1;
              const winRate = player.gamesPlayed > 0 ? Math.round((player.wins / player.gamesPlayed) * 100) : 0;
              
              return (
                <div 
                  key={player.id} 
                  className={`flex items-center p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${getRankStyle(rank)}`}
                  data-testid={`leaderboard-row-${rank}`}
                >
                  <div className="w-16 flex justify-center">
                    {rank <= 3 ? getRankIcon(rank) : (
                      <span className="text-xl font-orbitron font-bold text-electric-blue">#{rank}</span>
                    )}
                  </div>
                  
                  <div className="flex-1 ml-4">
                    <div className="flex items-center space-x-3">
                      {player.profileImageUrl && (
                        <img 
                          src={player.profileImageUrl} 
                          alt="Profile" 
                          className="w-12 h-12 rounded-full border-2 border-electric-blue object-cover" 
                        />
                      )}
                      <div>
                        <h4 className="font-semibold text-lg text-white">
                          {player.firstName || player.email || 'Player'}
                        </h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-400">
                          <span className="flex items-center">
                            <Trophy className="h-4 w-4 text-neon-green mr-1" />
                            {player.wins}W
                          </span>
                          <span className="flex items-center">
                            <i className="fas fa-times text-red-400 mr-1"></i>
                            {player.losses}L
                          </span>
                          <span className="text-electric-blue">
                            {player.gamesPlayed} games
                          </span>
                          {player.winStreak > 0 && (
                            <span className="px-2 py-1 bg-neon-green/20 text-neon-green rounded-full text-xs">
                              {player.winStreak} streak
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-orbitron font-bold text-neon-green">
                      {player.points}
                    </div>
                    <div className="text-sm text-gray-400">points</div>
                  </div>
                  
                  <div className="text-right ml-6">
                    <div className="text-xl font-orbitron font-bold text-electric-blue">
                      {winRate}%
                    </div>
                    <div className="text-sm text-gray-400">win rate</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Stats Overview */}
        <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-effect border-2 border-neon-orange/30">
            <CardContent className="p-6 text-center">
              <Trophy className="h-12 w-12 text-neon-orange mx-auto mb-4" />
              <h3 className="font-orbitron font-bold text-xl text-neon-orange mb-2">Total Players</h3>
              <p className="text-3xl font-orbitron font-bold text-white" data-testid="total-players">
                {leaderboard?.length || 0}
              </p>
            </CardContent>
          </Card>
          
          <Card className="glass-effect border-2 border-electric-blue/30">
            <CardContent className="p-6 text-center">
              <i className="fas fa-table-tennis text-4xl text-electric-blue mb-4"></i>
              <h3 className="font-orbitron font-bold text-xl text-electric-blue mb-2">Active Sessions</h3>
              <p className="text-sm text-gray-300">Live competitive environment</p>
            </CardContent>
          </Card>
          
          <Card className="glass-effect border-2 border-neon-green/30">
            <CardContent className="p-6 text-center">
              <i className="fas fa-crown text-4xl text-neon-green mb-4"></i>
              <h3 className="font-orbitron font-bold text-xl text-neon-green mb-2">Champion</h3>
              <p className="text-sm text-gray-300" data-testid="champion-name">
                {leaderboard?.[0]?.firstName || leaderboard?.[0]?.email || 'No champion yet'}
              </p>
            </CardContent>
          </Card>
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
          <button className="flex flex-col items-center space-y-1 text-neon-orange">
            <Trophy className="h-5 w-5" />
            <span className="text-xs">Rank</span>
          </button>
          <button 
            className="flex flex-col items-center space-y-1 text-gray-400"
            onClick={() => window.location.href = '/profile'}
          >
            <User className="h-5 w-5" />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
