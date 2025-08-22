import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Calendar, Users, User, Clock } from "lucide-react";

export default function BookingInterface() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedGameType, setSelectedGameType] = useState<'singles' | 'doubles'>('singles');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');

  // Generate time slots for today and tomorrow
  const generateTimeSlots = () => {
    const slots = [];
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    for (let day of [today, tomorrow]) {
      for (let hour = 9; hour <= 21; hour++) {
        const slotTime = new Date(day);
        slotTime.setHours(hour, 0, 0, 0);
        
        if (slotTime > new Date()) { // Only show future slots
          slots.push({
            id: slotTime.toISOString(),
            time: slotTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            date: slotTime.toLocaleDateString(),
            datetime: slotTime,
            available: Math.random() > 0.3, // 70% chance of being available
            isEventBlocked: Math.random() > 0.9, // 10% chance of event block
          });
        }
      }
    }
    
    return slots.slice(0, 12); // Show next 12 available slots
  };

  const timeSlots = generateTimeSlots();

  // Fetch existing bookings to check conflicts
  const { data: existingBookings } = useQuery({
    queryKey: ['/api/bookings/range', { 
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() // Next 2 days
    }],
    retry: false,
  });

  // Create booking mutation
  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      await apiRequest('POST', '/api/bookings', bookingData);
    },
    onSuccess: () => {
      toast({
        title: "Booking Successful!",
        description: "Table reserved successfully. You earned 1 point!",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setSelectedTimeSlot('');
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
        title: "Booking Failed",
        description: error.message || "Failed to create booking",
        variant: "destructive",
      });
    },
  });

  const handleBooking = async () => {
    if (!selectedTimeSlot) {
      toast({
        title: "Select Time Slot",
        description: "Please select a time slot before booking",
        variant: "destructive",
      });
      return;
    }

    const selectedSlot = timeSlots.find(slot => slot.id === selectedTimeSlot);
    if (!selectedSlot) return;

    const endTime = new Date(selectedSlot.datetime);
    endTime.setHours(endTime.getHours() + 1); // 1-hour booking

    const bookingData = {
      gameType: selectedGameType,
      startTime: selectedSlot.datetime.toISOString(),
      endTime: endTime.toISOString(),
      partnerId: null,
      opponents: [],
    };

    createBookingMutation.mutate(bookingData);
  };

  return (
    <Card className="neon-border glass-effect">
      <CardHeader>
        <CardTitle className="font-orbitron text-2xl bg-gradient-to-r from-neon-orange to-electric-blue bg-clip-text text-transparent">
          <Calendar className="inline mr-3 h-6 w-6" />
          Book Your Game
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Game Type Selection */}
        <div>
          <h3 className="font-semibold text-lg mb-4 text-neon-green">Game Type</h3>
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant={selectedGameType === 'singles' ? 'default' : 'outline'}
              className={`p-4 h-auto flex flex-col space-y-2 transition-all duration-300 ${
                selectedGameType === 'singles' 
                  ? 'bg-neon-orange/20 border-neon-orange text-neon-orange hover:bg-neon-orange/30' 
                  : 'border-gray-600 hover:border-neon-orange hover:text-neon-orange'
              }`}
              onClick={() => setSelectedGameType('singles')}
              data-testid="game-type-singles"
            >
              <User className="h-8 w-8" />
              <span className="font-orbitron font-semibold">Singles</span>
            </Button>
            <Button
              variant={selectedGameType === 'doubles' ? 'default' : 'outline'}
              className={`p-4 h-auto flex flex-col space-y-2 transition-all duration-300 ${
                selectedGameType === 'doubles' 
                  ? 'bg-electric-blue/20 border-electric-blue text-electric-blue hover:bg-electric-blue/30' 
                  : 'border-gray-600 hover:border-electric-blue hover:text-electric-blue'
              }`}
              onClick={() => setSelectedGameType('doubles')}
              data-testid="game-type-doubles"
            >
              <Users className="h-8 w-8" />
              <span className="font-orbitron font-semibold">Doubles</span>
            </Button>
          </div>
        </div>

        {/* Time Slots */}
        <div>
          <h3 className="font-semibold text-lg mb-4 text-neon-green flex items-center">
            <Clock className="mr-2 h-5 w-5" />
            Available Time Slots
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {timeSlots.map((slot) => {
              const isSelected = selectedTimeSlot === slot.id;
              const isConflicted = existingBookings?.some((booking: any) => 
                new Date(booking.startTime) <= slot.datetime && 
                new Date(booking.endTime) > slot.datetime
              );

              return (
                <Button
                  key={slot.id}
                  variant="outline"
                  className={`p-3 h-auto flex flex-col space-y-1 transition-all duration-300 ${
                    isSelected 
                      ? 'border-neon-green bg-neon-green/20 text-neon-green' 
                      : slot.isEventBlocked || isConflicted
                        ? 'border-red-500/50 bg-red-900/30 text-red-400 cursor-not-allowed opacity-50'
                        : slot.available 
                          ? 'border-gray-600 hover:border-neon-green hover:bg-neon-green/10 hover:text-neon-green'
                          : 'border-yellow-500/50 bg-yellow-900/30 text-yellow-400 cursor-not-allowed opacity-75'
                  }`}
                  onClick={() => {
                    if (slot.available && !slot.isEventBlocked && !isConflicted) {
                      setSelectedTimeSlot(slot.id);
                    }
                  }}
                  disabled={!slot.available || slot.isEventBlocked || isConflicted}
                  data-testid={`time-slot-${slot.id}`}
                >
                  <div className="font-orbitron font-semibold text-sm">
                    {slot.time}
                  </div>
                  <div className="text-xs">
                    {slot.date}
                  </div>
                  <div className="text-xs">
                    {slot.isEventBlocked || isConflicted ? (
                      <Badge variant="destructive" className="text-xs px-1 py-0">
                        {slot.isEventBlocked ? 'Event' : 'Booked'}
                      </Badge>
                    ) : slot.available ? (
                      <Badge variant="secondary" className="text-xs px-1 py-0 bg-neon-green/20 text-neon-green">
                        Available
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs px-1 py-0 border-yellow-500 text-yellow-400">
                        Taken
                      </Badge>
                    )}
                  </div>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Booking Action */}
        <Button
          onClick={handleBooking}
          disabled={!selectedTimeSlot || createBookingMutation.isPending}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-neon-orange via-electric-blue to-neon-green hover:scale-105 transition-transform duration-300 font-orbitron font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          data-testid="book-table-button"
        >
          {createBookingMutation.isPending ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
              <span>BOOKING...</span>
            </div>
          ) : (
            <>
              <i className="fas fa-rocket mr-2"></i>
              BOOK TABLE (+1 Point)
            </>
          )}
        </Button>

        {/* Info Text */}
        <div className="text-center text-sm text-gray-400 space-y-1">
          <p>🏓 Earn 1 point for booking a table</p>
          <p>⚡ Earn bonus points for winning matches</p>
          <p>🚫 Event blocks override bookings</p>
        </div>
      </CardContent>
    </Card>
  );
}
