import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { QrCode, Camera, RefreshCw, Smartphone, Monitor } from "lucide-react";

export default function QRCodeScanner() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<string>("");

  // Fetch QR code for table booking
  const { data: qrCodeData, refetch: refetchQRCode, isLoading: qrLoading } = useQuery({
    queryKey: ['/api/qr-code/table'],
    retry: false,
  });

  // Mock QR scanning function (in real app, would use camera API)
  const handleQRScan = useCallback(() => {
    setIsScanning(true);
    
    // Simulate QR code scanning
    setTimeout(() => {
      const mockQRData = `ping-pong-table:${Date.now()}`;
      setScannedData(mockQRData);
      setIsScanning(false);
      
      toast({
        title: "QR Code Scanned! 📱",
        description: "Table identified. You can now book this table.",
        variant: "default",
      });
    }, 2000);
  }, [toast]);

  // Quick booking from QR scan
  const quickBookMutation = useMutation({
    mutationFn: async () => {
      const now = new Date();
      const endTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
      
      await apiRequest('POST', '/api/bookings', {
        gameType: 'singles',
        startTime: now.toISOString(),
        endTime: endTime.toISOString(),
        partnerId: null,
        opponents: [],
      });
    },
    onSuccess: () => {
      toast({
        title: "Quick Booking Successful! 🏓",
        description: "Table booked for 1 hour. You earned 1 point!",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setScannedData("");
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
        title: "Quick Booking Failed",
        description: error.message || "Failed to book table",
        variant: "destructive",
      });
    },
  });

  const handleQuickBook = () => {
    if (!scannedData) {
      toast({
        title: "Scan QR Code First",
        description: "Please scan the table's QR code before booking",
        variant: "destructive",
      });
      return;
    }
    
    quickBookMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* QR Code Display */}
      <Card className="neon-border glass-effect text-center">
        <CardHeader>
          <CardTitle className="font-orbitron text-xl text-electric-blue">
            <QrCode className="inline mr-2 h-5 w-5" />
            Table QR Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* QR Code Display */}
          <div className="w-32 h-32 mx-auto bg-white rounded-xl flex items-center justify-center" data-testid="qr-code-display">
            {qrLoading ? (
              <div className="animate-spin w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full"></div>
            ) : qrCodeData?.qrCode ? (
              <img 
                src={qrCodeData.qrCode} 
                alt="Table QR Code" 
                className="w-28 h-28 rounded-lg"
              />
            ) : (
              <div className="w-24 h-24 bg-black rounded-lg flex items-center justify-center">
                <QrCode className="h-16 w-16 text-white" />
              </div>
            )}
          </div>
          
          <p className="text-sm text-gray-300 mb-4">Scan to book this table</p>
          
          <div className="space-y-2">
            <Button
              onClick={() => refetchQRCode()}
              disabled={qrLoading}
              size="sm"
              className="w-full bg-electric-blue/20 border border-electric-blue hover:bg-electric-blue/30 text-electric-blue font-semibold"
              data-testid="refresh-qr-button"
            >
              {qrLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin w-4 h-4 border-2 border-electric-blue border-t-transparent rounded-full"></div>
                  <span>Loading...</span>
                </div>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh Code
                </>
              )}
            </Button>
            
            <div className="flex items-center space-x-2 text-xs text-gray-400">
              <Monitor className="h-3 w-3" />
              <span>Display on public monitor</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* QR Scanner Interface */}
      <Card className="neon-border glass-effect">
        <CardHeader>
          <CardTitle className="font-orbitron text-xl text-neon-orange">
            <Camera className="inline mr-2 h-5 w-5" />
            QR Scanner
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Scanner Status */}
          <div className="text-center">
            {isScanning ? (
              <div className="space-y-4">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-neon-orange/20 to-electric-blue/20 rounded-xl flex items-center justify-center border-2 border-dashed border-neon-orange animate-pulse">
                  <Camera className="h-16 w-16 text-neon-orange animate-pulse" />
                </div>
                <p className="text-neon-orange font-semibold animate-pulse">Scanning for QR code...</p>
                <div className="w-24 h-1 bg-gray-600 rounded-full mx-auto overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-neon-orange to-electric-blue animate-pulse"></div>
                </div>
              </div>
            ) : scannedData ? (
              <div className="space-y-4">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-neon-green/20 to-electric-blue/20 rounded-xl flex items-center justify-center border-2 border-neon-green">
                  <QrCode className="h-16 w-16 text-neon-green" />
                </div>
                <p className="text-neon-green font-semibold">✅ QR Code Detected!</p>
                <div className="p-3 bg-neon-green/10 border border-neon-green/30 rounded-lg">
                  <p className="text-xs text-gray-300 font-mono" data-testid="scanned-data">
                    {scannedData}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-gray-600/20 to-gray-500/20 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-500">
                  <Camera className="h-16 w-16 text-gray-500" />
                </div>
                <p className="text-gray-400">Ready to scan QR code</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {!scannedData ? (
              <Button
                onClick={handleQRScan}
                disabled={isScanning}
                className="w-full bg-gradient-to-r from-neon-orange to-electric-blue hover:scale-105 transition-transform duration-300 font-semibold"
                data-testid="scan-qr-button"
              >
                {isScanning ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                    <span>Scanning...</span>
                  </div>
                ) : (
                  <>
                    <Camera className="mr-2 h-5 w-5" />
                    Scan QR Code
                  </>
                )}
              </Button>
            ) : (
              <div className="space-y-2">
                <Button
                  onClick={handleQuickBook}
                  disabled={quickBookMutation.isPending}
                  className="w-full bg-gradient-to-r from-neon-green to-electric-blue hover:scale-105 transition-transform duration-300 font-orbitron font-bold"
                  data-testid="quick-book-button"
                >
                  {quickBookMutation.isPending ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                      <span>BOOKING...</span>
                    </div>
                  ) : (
                    <>
                      <QrCode className="mr-2 h-5 w-5" />
                      QUICK BOOK NOW
                    </>
                  )}
                </Button>
                
                <Button
                  onClick={() => setScannedData("")}
                  variant="outline"
                  className="w-full border-gray-600 text-gray-400 hover:border-neon-orange hover:text-neon-orange"
                  data-testid="scan-again-button"
                >
                  Scan Again
                </Button>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center space-x-2 text-xs text-gray-400">
              <Smartphone className="h-3 w-3" />
              <span>Point camera at table QR code</span>
            </div>
            <div className="text-xs text-gray-500">
              QR codes are located next to each ping-pong table
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
