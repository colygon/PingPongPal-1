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
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [showCoworkerForm, setShowCoworkerForm] = useState(false);
  const [inviteMessage, setInviteMessage] = useState("");
  const [coworkerMessage, setCoworkerMessage] = useState("");

  // Fetch available users (mock leaderboard for invitation targets)
  const { data: availableUsers } = useQuery({
    queryKey: ['/api/leaderboard', { limit: 20 }],
    retry: false,
  });

  // Fetch user's invitations
  const { data: userInvitations, refetch: refetchInvitations } = useQuery({
    queryKey: ['/api/invitations/user'],
    retry: false,
  });

  // Fetch active coworker requests
  const { data: coworkerRequests, refetch: refetchCoworkerRequests } = useQuery({
    queryKey: ['/api/coworker-requests'],
    retry: false,
  });

  // Create invitation mutation
  const createInvitationMutation = useMutation({
    mutationFn: async (inviteData: any) => {
      await apiRequest('POST', '/api/invitations', inviteData);
    },
    onSuccess: () => {
      toast({
        title: "Invitation Sent! 📧",
        description: "Your meeting invitation has been sent.",
        variant: "default",
      });
      refetchInvitations();
      setShowInviteForm(false);
      setInviteMessage("");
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
        title: "Invitation Failed",
        description: error.message || "Failed to send invitation",
        variant: "destructive",
      });
    },
  });

  // Create coworker request mutation
  const createCoworkerRequestMutation = useMutation({
    mutationFn: async (requestData: any) => {
      await apiRequest('POST', '/api/coworker-requests', requestData);
    },
    onSuccess: () => {
      toast({
        title: "Room Sharing Request Posted! 🤝",
        description: "Your room sharing request is now visible to other users.",
        variant: "default",
      });
      refetchCoworkerRequests();
      setShowCoworkerForm(false);
      setCoworkerMessage("");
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
        title: "Room Sharing Request Failed",
        description: error.message || "Failed to create room sharing request",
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
      refetchInvitations();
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

  const handleInviteUser = (userId: string) => {
    if (!user || userId === user.id) return;
    
    createInvitationMutation.mutate({
      invitedId: userId,
      roomType: 'single',
      message: inviteMessage,
    });
  };

  const handleCreateCoworkerRequest = () => {
    createCoworkerRequestMutation.mutate({
      roomType: 'shared',
      message: coworkerMessage,
    });
  };

  const handleInvitationResponse = (invitationId: string, status: 'accepted' | 'declined') => {
    respondToInvitationMutation.mutate({ invitationId, status });
  };

  // Respond to invitation mutation
  const respondToInvitationMutation = useMutation({
    mutationFn: async ({ invitationId, status }: { invitationId: string; status: string }) => {
      await apiRequest('POST', `/api/invitations/${invitationId}/respond`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Response Sent! 📤",
        description: "Your response has been recorded.",
        variant: "default",
      });
      refetchInvitations();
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
        description: error.message || "Failed to respond to invitation",
        variant: "destructive",
      });
    },
  });

  return (
    <Card className="neon-border glass-effect">
      <CardHeader>
        <CardTitle className="font-orbitron text-2xl bg-gradient-to-r from-cyber-purple to-neon-green bg-clip-text text-transparent">
          <Users className="inline mr-3 h-6 w-6" />
          Meeting Invitations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => setShowInviteForm(!showInviteForm)}
            className="p-4 h-auto flex flex-col space-y-2 bg-cyber-purple/20 border-2 border-cyber-purple hover:bg-cyber-purple/30 transition-all duration-300"
            data-testid="challenge-players-button"
          >
            <Swords className="h-6 w-6 text-cyber-purple" />
            <span className="font-orbitron font-semibold text-cyber-purple">Invite User</span>
          </Button>
          
          <Button
            onClick={() => setShowCoworkerForm(!showCoworkerForm)}
            className="p-4 h-auto flex flex-col space-y-2 bg-neon-green/20 border-2 border-neon-green hover:bg-neon-green/30 transition-all duration-300"
            data-testid="find-coworker-button"
          >
            <Users className="h-6 w-6 text-neon-green" />
            <span className="font-orbitron font-semibold text-neon-green">Find Coworker</span>
          </Button>
        </div>

        {/* Invitation Form */}
        {showInviteForm && (
          <div className="p-4 rounded-xl bg-cyber-purple/10 border border-cyber-purple/30 space-y-4" data-testid="challenge-form">
            <h4 className="font-semibold text-cyber-purple flex items-center">
              <MessageCircle className="mr-2 h-4 w-4" />
              Invitation Message (Optional)
            </h4>
            <Textarea
              placeholder="Add an invitation message..."
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              className="bg-space-gray border-gray-600 text-white"
              data-testid="challenge-message-input"
            />
          </div>
        )}

        {/* Coworker Request Form */}
        {showCoworkerForm && (
          <div className="p-4 rounded-xl bg-neon-green/10 border border-neon-green/30 space-y-4" data-testid="coworker-form">
            <h4 className="font-semibold text-neon-green flex items-center">
              <MessageCircle className="mr-2 h-4 w-4" />
              Coworker Request Details
            </h4>
            <Textarea
              placeholder="Looking for a room sharing coworker..."
              value={coworkerMessage}
              onChange={(e) => setCoworkerMessage(e.target.value)}
              className="bg-space-gray border-gray-600 text-white"
              data-testid="coworker-message-input"
            />
            <Button
              onClick={handleCreateCoworkerRequest}
              disabled={createCoworkerRequestMutation.isPending}
              className="w-full bg-neon-green/20 border border-neon-green hover:bg-neon-green/30 text-neon-green font-semibold"
              data-testid="post-coworker-request-button"
            >
              {createCoworkerRequestMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin w-4 h-4 border-2 border-neon-green border-t-transparent rounded-full"></div>
                  <span>Posting...</span>
                </div>
              ) : (
                <>
                  <Users className="mr-2 h-4 w-4" />
                  Post Room Share Request
                </>
              )}
            </Button>
          </div>
        )}

        {/* Available Users */}
        {showInviteForm && availableUsers && (
          <div className="space-y-4">
            <h4 className="font-semibold text-cyber-purple">Available Users</h4>
            <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto">
              {availableUsers
                .filter((user_item: any) => user_item.id !== user?.id)
                .slice(0, 10)
                .map((user_item: any) => {
                  const shareRate = user_item.totalBookings > 0 ? Math.round((user_item.sharedBookings / user_item.totalBookings) * 100) : 0;
                  
                  return (
                    <div 
                      key={user_item.id} 
                      className="card-3d bg-space-gray rounded-xl p-4 hover:bg-gray-700/50 transition-all duration-300 cursor-pointer"
                      data-testid={`invite-user-${user_item.id}`}
                    >
                      <div className="flex items-center space-x-4">
                        {user_item.profileImageUrl && (
                          <img 
                            src={user_item.profileImageUrl} 
                            alt="User avatar" 
                            className="w-12 h-12 rounded-full ring-2 ring-neon-orange object-cover" 
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-neon-orange">
                            {user_item.firstName || user_item.email || 'User'}
                          </h3>
                          <div className="flex items-center space-x-4 text-xs text-gray-400">
                            <span className="flex items-center">
                              <CheckCircle className="h-3 w-3 text-neon-green mr-1" />
                              {user_item.totalBookings || 0} bookings
                            </span>
                            <span className="flex items-center">
                              <Users className="h-3 w-3 text-electric-blue mr-1" />
                              {user_item.sharedBookings || 0} shared
                            </span>
                            <span className="text-electric-blue">{user_item.points} pts</span>
                            <span className="text-cyber-purple">{shareRate}%</span>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleInviteUser(user_item.id)}
                          disabled={createInvitationMutation.isPending}
                          size="sm"
                          className="px-3 py-1 bg-cyber-purple/20 border border-cyber-purple hover:bg-cyber-purple/40 text-cyber-purple font-semibold"
                          data-testid={`invite-button-${user_item.id}`}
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

        {/* Active Coworker Requests */}
        {coworkerRequests && coworkerRequests.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-semibold text-neon-green flex items-center">
              <Users className="mr-2 h-4 w-4" />
              Looking for Coworkers
            </h4>
            <div className="space-y-3">
              {coworkerRequests.slice(0, 5).map((request: any) => (
                <div key={request.id} className="p-3 rounded-xl bg-neon-green/10 border border-neon-green/30" data-testid={`coworker-request-${request.id}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-neon-green">User Looking for Room Share</span>
                    <Badge variant="secondary" className="bg-neon-green/20 text-neon-green">
                      {request.roomType?.toUpperCase() || 'SHARED'}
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
                      data-testid={`coworker-with-button-${request.id}`}
                    >
                      Share Room
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* User's Invitations */}
        {userInvitations && userInvitations.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-semibold text-electric-blue">Your Invitations</h4>
            <div className="space-y-3">
              {userInvitations.slice(0, 5).map((invitation: any) => (
                <div key={invitation.id} className="p-3 rounded-xl bg-electric-blue/10 border border-electric-blue/30" data-testid={`user-invitation-${invitation.id}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-electric-blue">
                      {invitation.inviterId === user?.id ? 'Invitation Sent' : 'Invitation Received'}
                    </span>
                    <Badge 
                      variant={invitation.status === 'pending' ? 'secondary' : invitation.status === 'accepted' ? 'default' : 'destructive'}
                      className="text-xs"
                    >
                      {invitation.status.toUpperCase()}
                    </Badge>
                  </div>
                  {invitation.message && (
                    <p className="text-sm text-gray-300 mb-2">{invitation.message}</p>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {new Date(invitation.createdAt).toLocaleDateString()}
                    </span>
                    {invitation.invitedId === user?.id && invitation.status === 'pending' && (
                      <div className="space-x-2">
                        <Button
                          onClick={() => handleInvitationResponse(invitation.id, 'accepted')}
                          disabled={respondToInvitationMutation.isPending}
                          size="sm"
                          className="px-2 py-1 bg-neon-green/20 border border-neon-green hover:bg-neon-green/30 text-neon-green font-semibold text-xs"
                          data-testid={`accept-invitation-${invitation.id}`}
                        >
                          Accept
                        </Button>
                        <Button
                          onClick={() => handleInvitationResponse(invitation.id, 'declined')}
                          disabled={respondToInvitationMutation.isPending}
                          size="sm"
                          className="px-2 py-1 bg-red-500/20 border border-red-500 hover:bg-red-500/30 text-red-400 font-semibold text-xs"
                          data-testid={`decline-invitation-${invitation.id}`}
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
        {!userInvitations?.length && !coworkerRequests?.length && !showInviteForm && !showCoworkerForm && (
          <div className="text-center py-8 text-gray-400">
            <Users className="h-12 w-12 mx-auto mb-4 text-gray-600" />
            <p className="mb-2">No active invitations or room share requests</p>
            <p className="text-sm">Invite other users or find a room sharing coworker to get started!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
