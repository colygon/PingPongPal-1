import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";
import { Trophy, Target, Users, User, CheckCircle, X, Clock } from "lucide-react";

export default function MatchResult() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const [gameType, setGameType] = useState<'singles' | 'doubles'>('singles');
  const [winnerScore, setWinnerScore] = useState('');
  const [loserScore, setLoserScore] = useState('');
  const [opponentId, setOpponentId] = useState('');
  const [coworkerId, setCoworkerId] = useState('');
  const [opponentCoworkerId, setOpponentCoworkerId] = useState('');
  const [isWinner, setIsWinner] = useState<boolean>(true);

  // Fetch available players for opponent selection
  const { data: availablePlayers } = useQuery({
    queryKey: ['/api/leaderboard', { limit: 50 }],
    retry: false,
  });

  // Fetch pending matches for approval
  const { data: pendingMatches, refetch: refetchMatches } = useQuery({
    queryKey: ['/api/matches/user'],
    retry: false,
  });

  // Submit match result mutation
  const submitMatchMutation = useMutation({
    mutationFn: async (matchData: any) => {
      await apiRequest('POST', '/api/matches', matchData);
    },
    onSuccess: () => {
      toast({
        title: "Match Submitted! 🏓",
        description: "Match result submitted. Waiting for opponent approval.",
        variant: "default",
      });
      refetchMatches();
      // Reset form
      setWinnerScore('');
      setLoserScore('');
      setOpponentId('');
      setCoworkerId('');
      setOpponentCoworkerId('');
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Submit Failed",
        description: error.message || "Failed to submit match result",
        variant: "destructive",
      });
    },
  });

  // Approve match mutation
  const approveMatchMutation = useMutation({
    mutationFn: async (matchId: string) => {
      await apiRequest('POST', `/api/matches/${matchId}/approve`);
    },
    onSuccess: () => {
      toast({
        title: "Match Approved! ✅",
        description: "Points have been awarded to the winner.",
        variant: "default",
      });
      refetchMatches();
      queryClient.invalidateQueries({ queryKey: ['/api/leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Approval Failed",
        description: error.message || "Failed to approve match",
        variant: "destructive",
      });
    },
  });

  // Dispute match mutation
  const disputeMatchMutation = useMutation({
    mutationFn: async (matchId: string) => {
      await apiRequest('POST', `/api/matches/${matchId}/dispute`);
    },
    onSuccess: () => {
      toast({
        title: "Match Disputed ⚠️",
        description: "Match has been flagged for review.",
        variant: "default",
      });
      refetchMatches();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Dispute Failed",
        description: error.message || "Failed to dispute match",
        variant: "destructive",
      });
    },
  });

  const handleSubmitMatch = () => {
    if (!user || !opponentId || !winnerScore || !loserScore) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const winner = isWinner ? user.id : opponentId;
    const loser = isWinner ? opponentId : user.id;
    const finalWinnerScore = parseInt(isWinner ? winnerScore : loserScore);
    const finalLoserScore = parseInt(isWinner ? loserScore : winnerScore);

    const matchData = {
      gameType,
      winnerId: winner,
      loserId: loser,
      winnerScore: finalWinnerScore,
      loserScore: finalLoserScore,
      winnerCoworkerId: gameType === 'doubles' && isWinner ? coworkerId : (gameType === 'doubles' && !isWinner ? opponentCoworkerId : null),
      loserCoworkerId: gameType === 'doubles' && !isWinner ? coworkerId : (gameType === 'doubles' && isWinner ? opponentCoworkerId : null),
    };

    submitMatchMutation.mutate(matchData);
  };

  const handleApproveMatch = (matchId: string) => {
    approveMatchMutation.mutate(matchId);
  };

  const handleDisputeMatch = (matchId: string) => {
    disputeMatchMutation.mutate(matchId);
  };

  const getPlayerName = (playerId: string) => {
    const player = availablePlayers?.find((p: any) => p.id === playerId);
    return player?.firstName || player?.email || 'Unknown Player';
  };

  return (
    <div className="space-y-6">
      {/* Submit Match Result */}
      <Card className="neon-border glass-effect">
        <CardHeader>
          <CardTitle className="font-orbitron text-2xl bg-gradient-to-r from-neon-green to-cyber-purple bg-clip-text text-transparent">
            <Trophy className="inline mr-3 h-6 w-6" />
            Submit Match Result
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Game Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Game Type</label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={gameType === 'singles' ? 'default' : 'outline'}
                className={`p-3 h-auto flex items-center justify-center space-x-2 ${
                  gameType === 'singles' 
                    ? 'bg-neon-green/20 border-neon-green text-neon-green' 
                    : 'border-gray-600 hover:border-neon-green hover:text-neon-green'
                }`}
                onClick={() => setGameType('singles')}
                data-testid="match-type-singles"
              >
                <User className="h-5 w-5" />
                <span className="font-semibold">Singles</span>
              </Button>
              <Button
                variant={gameType === 'doubles' ? 'default' : 'outline'}
                className={`p-3 h-auto flex items-center justify-center space-x-2 ${
                  gameType === 'doubles' 
                    ? 'bg-electric-blue/20 border-electric-blue text-electric-blue' 
                    : 'border-gray-600 hover:border-electric-blue hover:text-electric-blue'
                }`}
                onClick={() => setGameType('doubles')}
                data-testid="match-type-doubles"
              >
                <Users className="h-5 w-5" />
                <span className="font-semibold">Doubles</span>
              </Button>
            </div>
          </div>

          {/* Result Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Match Result</label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={isWinner ? 'default' : 'outline'}
                className={`p-3 h-auto flex items-center justify-center space-x-2 ${
                  isWinner 
                    ? 'bg-neon-green/20 border-neon-green text-neon-green' 
                    : 'border-gray-600 hover:border-neon-green hover:text-neon-green'
                }`}
                onClick={() => setIsWinner(true)}
                data-testid="result-won"
              >
                <Trophy className="h-5 w-5" />
                <span className="font-semibold">I Won</span>
              </Button>
              <Button
                variant={!isWinner ? 'default' : 'outline'}
                className={`p-3 h-auto flex items-center justify-center space-x-2 ${
                  !isWinner 
                    ? 'bg-red-500/20 border-red-500 text-red-400' 
                    : 'border-gray-600 hover:border-red-500 hover:text-red-400'
                }`}
                onClick={() => setIsWinner(false)}
                data-testid="result-lost"
              >
                <Target className="h-5 w-5" />
                <span className="font-semibold">I Lost</span>
              </Button>
            </div>
          </div>

          {/* Opponent Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Opponent</label>
            <Select value={opponentId} onValueChange={setOpponentId}>
              <SelectTrigger className="bg-space-gray border-gray-600 text-white" data-testid="opponent-select">
                <SelectValue placeholder="Select opponent" />
              </SelectTrigger>
              <SelectContent className="bg-space-gray border-gray-600">
                {availablePlayers
                  ?.filter((player: any) => player.id !== user?.id)
                  .map((player: any) => (
                    <SelectItem key={player.id} value={player.id}>
                      {player.firstName || player.email}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Partner Selection for Doubles */}
          {gameType === 'doubles' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Your Coworker</label>
                <Select value={coworkerId} onValueChange={setCoworkerId}>
                  <SelectTrigger className="bg-space-gray border-gray-600 text-white" data-testid="coworker-select">
                    <SelectValue placeholder="Select coworker" />
                  </SelectTrigger>
                  <SelectContent className="bg-space-gray border-gray-600">
                    {availablePlayers
                      ?.filter((player: any) => player.id !== user?.id && player.id !== opponentId)
                      .map((player: any) => (
                        <SelectItem key={player.id} value={player.id}>
                          {player.firstName || player.email}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Opponent's Coworker</label>
                <Select value={opponentCoworkerId} onValueChange={setOpponentCoworkerId}>
                  <SelectTrigger className="bg-space-gray border-gray-600 text-white" data-testid="opponent-coworker-select">
                    <SelectValue placeholder="Select opponent's coworker" />
                  </SelectTrigger>
                  <SelectContent className="bg-space-gray border-gray-600">
                    {availablePlayers
                      ?.filter((player: any) => player.id !== user?.id && player.id !== opponentId && player.id !== coworkerId)
                      .map((player: any) => (
                        <SelectItem key={player.id} value={player.id}>
                          {player.firstName || player.email}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Score Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Final Score</label>
            <div className="grid grid-cols-3 gap-3 items-center">
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  {isWinner ? 'Your Score' : 'Opponent Score'}
                </label>
                <Input
                  type="number"
                  min="0"
                  max="30"
                  value={winnerScore}
                  onChange={(e) => setWinnerScore(e.target.value)}
                  className="bg-space-gray border-gray-600 text-white text-center text-xl font-orbitron"
                  placeholder="21"
                  data-testid="winner-score-input"
                />
              </div>
              
              <div className="text-center">
                <span className="text-2xl font-orbitron text-gray-500">VS</span>
              </div>
              
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  {isWinner ? 'Opponent Score' : 'Your Score'}
                </label>
                <Input
                  type="number"
                  min="0"
                  max="30"
                  value={loserScore}
                  onChange={(e) => setLoserScore(e.target.value)}
                  className="bg-space-gray border-gray-600 text-white text-center text-xl font-orbitron"
                  placeholder="18"
                  data-testid="loser-score-input"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleSubmitMatch}
            disabled={!opponentId || !winnerScore || !loserScore || submitMatchMutation.isPending}
            className="w-full py-4 bg-gradient-to-r from-neon-green via-electric-blue to-cyber-purple hover:scale-105 transition-transform duration-300 font-orbitron font-bold text-lg"
            data-testid="submit-match-button"
          >
            {submitMatchMutation.isPending ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                <span>SUBMITTING...</span>
              </div>
            ) : (
              <>
                <Trophy className="mr-2 h-5 w-5" />
                SUBMIT MATCH RESULT
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Pending Matches for Approval */}
      {pendingMatches && pendingMatches.length > 0 && (
        <Card className="neon-border glass-effect">
          <CardHeader>
            <CardTitle className="font-orbitron text-xl bg-gradient-to-r from-electric-blue to-neon-orange bg-clip-text text-transparent">
              <Clock className="inline mr-2 h-5 w-5" />
              Pending Approvals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingMatches
                .filter((match: any) => match.status === 'pending' && (match.loserId === user?.id || match.loserCoworkerId === user?.id))
                .map((match: any) => (
                  <div key={match.id} className="p-4 rounded-xl bg-electric-blue/10 border border-electric-blue/30" data-testid={`pending-match-${match.id}`}>
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400">
                        PENDING APPROVAL
                      </Badge>
                      <span className="text-xs text-gray-400">
                        {new Date(match.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-center">
                        <div className="font-semibold text-neon-green">Winner</div>
                        <div className="text-sm text-gray-300">{getPlayerName(match.winnerId)}</div>
                        <div className="text-2xl font-orbitron font-bold text-neon-green">{match.winnerScore}</div>
                      </div>
                      <div className="text-center">
                        <span className="text-gray-500 font-orbitron text-xl">VS</span>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-gray-300">Loser</div>
                        <div className="text-sm text-gray-300">{getPlayerName(match.loserId)}</div>
                        <div className="text-2xl font-orbitron font-bold text-gray-400">{match.loserScore}</div>
                      </div>
                    </div>
                    
                    <div className="text-center mb-4">
                      <span className="text-sm text-gray-400">Points to be awarded: </span>
                      <span className="text-neon-green font-semibold">+{match.pointsAwarded}</span>
                    </div>
                    
                    <div className="flex space-x-3">
                      <Button
                        onClick={() => handleApproveMatch(match.id)}
                        disabled={approveMatchMutation.isPending}
                        className="flex-1 bg-neon-green/20 border border-neon-green hover:bg-neon-green/30 text-neon-green font-semibold"
                        data-testid={`approve-match-${match.id}`}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve Result
                      </Button>
                      <Button
                        onClick={() => handleDisputeMatch(match.id)}
                        disabled={disputeMatchMutation.isPending}
                        className="flex-1 bg-red-500/20 border border-red-500 hover:bg-red-500/30 text-red-400 font-semibold"
                        data-testid={`dispute-match-${match.id}`}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Dispute
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
