import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";
import { Swords, Users, MessageCircle, Clock, CheckCircle, X } from "lucide-react";

export default function PlayerChallenge() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [showChallengeForm, setShowChallengeForm] = useState(false);
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [challengeMessage, setChallengeMessage] = useState("");
  const [partnerMessage, setPartnerMessage] = useState("");

  // Fetch available players (mock leaderboard for challenge targets)
  const { data: availablePlayers } = useQuery({
    queryKey: ['/api/leaderboard', { limit: 20 }],
    retry: false,
  });

  // Fetch user's challenges
  const { data: userChallenges, refetch: refetchChallenges } = useQuery({
    queryKey: ['/api/challenges/user'],
    retry: false,
  });

  // Fetch active partner requests
  const { data: partnerRequests, refetch: refetchPartnerRequests } = useQuery({
    queryKey: ['/api/partner-requests'],
    retry: false,
  });

  // Create challenge mutation
  const createChallengeMutation = useMutation({
    mutationFn: async (challengeData: any) => {
      await apiRequest('POST', '/api/challenges', challengeData);
    },
    onSuccess: () => {
      toast({
        title: "Challenge Sent! ⚔️",
        description: "Your challenge has been sent to the player.",
        variant: "default",
      });
      refetchChallenges();
      setShowChallengeForm(false);
      setChallengeMessage("");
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
        title: "Challenge Failed",
        description: error.message || "Failed to send challenge",
        variant: "destructive",
      });
    },
  });

  // Create partner request mutation
  const createPartnerRequestMutation = useMutation({
    mutationFn: async (requestData: any) => {
      await apiRequest('POST', '/api/partner-requests', requestData);
    },
    onSuccess: () => {
      toast({
        title: "Partner Request Posted! 🤝",
        description: "Your partner request is now visible to other players.",
        variant: "default",
      });
      refetchPartnerRequests();
      setShowPartnerForm(false);
      setPartnerMessage("");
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
        title: "Partner Request Failed",
        description: error.message || "Failed to create partner request",
        variant: "destructive",
      });
    },
  });

  // Respond to challenge mutation
  const respondToChallengeMutation = useMutation({
    mutationFn: async ({ challengeId, status }: { challengeId: string; status: string }) => {
      await apiRequest('POST', `/api/challenges/${challengeId}/respond`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Response Sent! 📤",
        description: "Your response has been recorded.",
        variant: "default",
      });
      refetchChallenges();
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
        title: "Response Failed",
        description: error.message || "Failed to respond to challenge",
        variant: "destructive",
      });
    },
  });

  const handleChallengePlayer = (playerId: string) => {
    if (!user || playerId === user.id) return;
    
    createChallengeMutation.mutate({
      challengedId: playerId,
      gameType: 'singles',
      message: challengeMessage,
    });
  };

  const handleCreatePartnerRequest = () => {
    createPartnerRequestMutation.mutate({
      gameType: 'doubles',
      message: partnerMessage,
    });
  };

  const handleChallengeResponse = (challengeId: string, status: 'accepted' | 'declined') => {
    respondToChallengeMutation.mutate({ challengeId, status });
  };

  return (
    <Card className="neon-border glass-effect">
      <CardHeader>
        <CardTitle className="font-orbitron text-2xl bg-gradient-to-r from-cyber-purple to-neon-green bg-clip-text text-transparent">
          <Swords className="inline mr-3 h-6 w-6" />
          Player Challenges
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => setShowChallengeForm(!showChallengeForm)}
            className="p-4 h-auto flex flex-col space-y-2 bg-cyber-purple/20 border-2 border-cyber-purple hover:bg-cyber-purple/30 transition-all duration-300"
            data-testid="challenge-players-button"
          >
            <Swords className="h-6 w-6 text-cyber-purple" />
            <span className="font-orbitron font-semibold text-cyber-purple">Challenge Player</span>
          </Button>
          
          <Button
            onClick={() => setShowPartnerForm(!showPartnerForm)}
            className="p-4 h-auto flex flex-col space-y-2 bg-neon-green/20 border-2 border-neon-green hover:bg-neon-green/30 transition-all duration-300"
            data-testid="find-partner-button"
          >
            <Users className="h-6 w-6 text-neon-green" />
            <span className="font-orbitron font-semibold text-neon-green">Find Partner</span>
          </Button>
        </div>

        {/* Challenge Form */}
        {showChallengeForm && (
          <div className="p-4 rounded-xl bg-cyber-purple/10 border border-cyber-purple/30 space-y-4" data-testid="challenge-form">
            <h4 className="font-semibold text-cyber-purple flex items-center">
              <MessageCircle className="mr-2 h-4 w-4" />
              Challenge Message (Optional)
            </h4>
            <Textarea
              placeholder="Add a challenge message..."
              value={challengeMessage}
              onChange={(e) => setChallengeMessage(e.target.value)}
              className="bg-space-gray border-gray-600 text-white"
              data-testid="challenge-message-input"
            />
          </div>
        )}

        {/* Partner Request Form */}
        {showPartnerForm && (
          <div className="p-4 rounded-xl bg-neon-green/10 border border-neon-green/30 space-y-4" data-testid="partner-form">
            <h4 className="font-semibold text-neon-green flex items-center">
              <MessageCircle className="mr-2 h-4 w-4" />
              Partner Request Details
            </h4>
            <Textarea
              placeholder="Looking for a doubles partner..."
              value={partnerMessage}
              onChange={(e) => setPartnerMessage(e.target.value)}
              className="bg-space-gray border-gray-600 text-white"
              data-testid="partner-message-input"
            />
            <Button
              onClick={handleCreatePartnerRequest}
              disabled={createPartnerRequestMutation.isPending}
              className="w-full bg-neon-green/20 border border-neon-green hover:bg-neon-green/30 text-neon-green font-semibold"
              data-testid="post-partner-request-button"
            >
              {createPartnerRequestMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin w-4 h-4 border-2 border-neon-green border-t-transparent rounded-full"></div>
                  <span>Posting...</span>
                </div>
              ) : (
                <>
                  <Users className="mr-2 h-4 w-4" />
                  Post Partner Request
                </>
              )}
            </Button>
          </div>
        )}

        {/* Available Players */}
        {showChallengeForm && availablePlayers && (
          <div className="space-y-4">
            <h4 className="font-semibold text-cyber-purple">Available Players</h4>
            <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto">
              {availablePlayers
                .filter((player: any) => player.id !== user?.id)
                .slice(0, 10)
                .map((player: any) => {
                  const winRate = player.gamesPlayed > 0 ? Math.round((player.wins / player.gamesPlayed) * 100) : 0;
                  
                  return (
                    <div 
                      key={player.id} 
                      className="card-3d bg-space-gray rounded-xl p-4 hover:bg-gray-700/50 transition-all duration-300 cursor-pointer"
                      data-testid={`challenge-player-${player.id}`}
                    >
                      <div className="flex items-center space-x-4">
                        {player.profileImageUrl && (
                          <img 
                            src={player.profileImageUrl} 
                            alt="Player avatar" 
                            className="w-12 h-12 rounded-full ring-2 ring-neon-orange object-cover" 
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-neon-orange">
                            {player.firstName || player.email || 'Player'}
                          </h3>
                          <div className="flex items-center space-x-4 text-xs text-gray-400">
                            <span className="flex items-center">
                              <CheckCircle className="h-3 w-3 text-neon-green mr-1" />
                              {player.wins}W
                            </span>
                            <span className="flex items-center">
                              <X className="h-3 w-3 text-red-400 mr-1" />
                              {player.losses}L
                            </span>
                            <span className="text-electric-blue">{player.points} pts</span>
                            <span className="text-cyber-purple">{winRate}%</span>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleChallengePlayer(player.id)}
                          disabled={createChallengeMutation.isPending}
                          size="sm"
                          className="px-3 py-1 bg-cyber-purple/20 border border-cyber-purple hover:bg-cyber-purple/40 text-cyber-purple font-semibold"
                          data-testid={`challenge-button-${player.id}`}
                        >
                          <Swords className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Active Partner Requests */}
        {partnerRequests && partnerRequests.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-semibold text-neon-green flex items-center">
              <Users className="mr-2 h-4 w-4" />
              Looking for Partners
            </h4>
            <div className="space-y-3">
              {partnerRequests.slice(0, 5).map((request: any) => (
                <div key={request.id} className="p-3 rounded-xl bg-neon-green/10 border border-neon-green/30" data-testid={`partner-request-${request.id}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-neon-green">Player Looking for Partner</span>
                    <Badge variant="secondary" className="bg-neon-green/20 text-neon-green">
                      {request.gameType.toUpperCase()}
                    </Badge>
                  </div>
                  {request.message && (
                    <p className="text-sm text-gray-300 mb-2">{request.message}</p>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {new Date(request.createdAt).toLocaleDateString()}
                    </span>
                    <Button 
                      size="sm"
                      className="px-3 py-1 bg-neon-green/20 border border-neon-green hover:bg-neon-green/30 text-neon-green font-semibold text-xs"
                      data-testid={`partner-with-button-${request.id}`}
                    >
                      Partner Up
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* User's Challenges */}
        {userChallenges && userChallenges.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-semibold text-electric-blue">Your Challenges</h4>
            <div className="space-y-3">
              {userChallenges.slice(0, 5).map((challenge: any) => (
                <div key={challenge.id} className="p-3 rounded-xl bg-electric-blue/10 border border-electric-blue/30" data-testid={`user-challenge-${challenge.id}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-electric-blue">
                      {challenge.challengerId === user?.id ? 'Challenge Sent' : 'Challenge Received'}
                    </span>
                    <Badge 
                      variant={challenge.status === 'pending' ? 'secondary' : challenge.status === 'accepted' ? 'default' : 'destructive'}
                      className="text-xs"
                    >
                      {challenge.status.toUpperCase()}
                    </Badge>
                  </div>
                  {challenge.message && (
                    <p className="text-sm text-gray-300 mb-2">{challenge.message}</p>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {new Date(challenge.createdAt).toLocaleDateString()}
                    </span>
                    {challenge.challengedId === user?.id && challenge.status === 'pending' && (
                      <div className="space-x-2">
                        <Button
                          onClick={() => handleChallengeResponse(challenge.id, 'accepted')}
                          disabled={respondToChallengeMutation.isPending}
                          size="sm"
                          className="px-2 py-1 bg-neon-green/20 border border-neon-green hover:bg-neon-green/30 text-neon-green font-semibold text-xs"
                          data-testid={`accept-challenge-${challenge.id}`}
                        >
                          Accept
                        </Button>
                        <Button
                          onClick={() => handleChallengeResponse(challenge.id, 'declined')}
                          disabled={respondToChallengeMutation.isPending}
                          size="sm"
                          className="px-2 py-1 bg-red-500/20 border border-red-500 hover:bg-red-500/30 text-red-400 font-semibold text-xs"
                          data-testid={`decline-challenge-${challenge.id}`}
                        >
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty States */}
        {!userChallenges?.length && !partnerRequests?.length && !showChallengeForm && !showPartnerForm && (
          <div className="text-center py-8 text-gray-400">
            <Swords className="h-12 w-12 mx-auto mb-4 text-gray-600" />
            <p className="mb-2">No active challenges or partner requests</p>
            <p className="text-sm">Challenge other players or find a doubles partner to get started!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
