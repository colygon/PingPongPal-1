import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Users, Calendar, Zap } from "lucide-react";

export default function Landing() {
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
          
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-neon-orange to-electric-blue hover:scale-105 transition-transform duration-300 font-semibold"
            data-testid="login-button"
          >
            Login to Play
          </Button>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <h2 className="font-orbitron font-bold text-5xl md:text-7xl mb-6 glow-text text-electric-blue">
            BOOK • MEET • COLLABORATE
          </h2>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            The ultimate meeting room booking and collaboration system. 
            Book solo or share rooms, earn points for collaboration, and boost productivity!
          </p>
          <Button
            onClick={() => window.location.href = '/api/login'}
            className="px-8 py-4 text-xl rounded-xl bg-gradient-to-r from-neon-orange via-electric-blue to-neon-green hover:scale-110 transition-transform duration-300 font-orbitron font-bold shadow-neon"
            data-testid="hero-login-button"
          >
            <Zap className="mr-3 h-6 w-6" />
            START BOOKING NOW
          </Button>
        </section>

        {/* Features */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          <Card className="card-3d glass-effect border-2 border-neon-orange/30 hover:border-neon-orange transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-neon-orange to-electric-blue rounded-full mx-auto mb-4 flex items-center justify-center">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-orbitron font-bold text-xl text-neon-orange mb-2">Quick Booking</h3>
              <p className="text-gray-300">Reserve meeting rooms instantly with QR code scanning or manual booking</p>
            </CardContent>
          </Card>

          <Card className="card-3d glass-effect border-2 border-electric-blue/30 hover:border-electric-blue transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-electric-blue to-cyber-purple rounded-full mx-auto mb-4 flex items-center justify-center">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-orbitron font-bold text-xl text-electric-blue mb-2">Room Sharing</h3>
              <p className="text-gray-300">Share meeting rooms with colleagues and earn bonus points for collaboration</p>
            </CardContent>
          </Card>

          <Card className="card-3d glass-effect border-2 border-neon-green/30 hover:border-neon-green transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-electric-blue rounded-full mx-auto mb-4 flex items-center justify-center">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-orbitron font-bold text-xl text-neon-green mb-2">Live Rankings</h3>
              <p className="text-gray-300">Real-time leaderboards and tournament management system</p>
            </CardContent>
          </Card>

          <Card className="card-3d glass-effect border-2 border-cyber-purple/30 hover:border-cyber-purple transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-cyber-purple to-neon-orange rounded-full mx-auto mb-4 flex items-center justify-center">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-orbitron font-bold text-xl text-cyber-purple mb-2">Gamification</h3>
              <p className="text-gray-300">Earn points, unlock achievements, and climb the global rankings</p>
            </CardContent>
          </Card>
        </section>

        {/* CTA Section */}
        <section className="text-center">
          <div className="glass-effect border-2 border-electric-blue/30 rounded-2xl p-8 max-w-2xl mx-auto">
            <h3 className="font-orbitron font-bold text-3xl text-electric-blue mb-4">
              Ready to Enter the Arena?
            </h3>
            <p className="text-gray-300 mb-6">
              Join the community of ping-pong champions and start your journey to the top of the leaderboard!
            </p>
            <Button
              onClick={() => window.location.href = '/api/login'}
              className="px-8 py-4 text-xl rounded-xl bg-gradient-to-r from-electric-blue to-neon-green hover:scale-105 transition-transform duration-300 font-bold"
              data-testid="cta-login-button"
            >
              Login & Start Playing
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-700 mt-20 py-8">
        <div className="container mx-auto px-4 text-center text-gray-400">
          <p>&copy; 2024 PingPong Arena. Dominate the table.</p>
        </div>
      </footer>
    </div>
  );
}
