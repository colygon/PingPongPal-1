import { useEffect, useRef, useState } from 'react';

interface WebSocketMessage {
  data: string;
  timeStamp: number;
}

interface UseWebSocketReturn {
  lastMessage: WebSocketMessage | null;
  connectionStatus: 'Connecting' | 'Open' | 'Closing' | 'Closed';
  sendMessage: (message: string) => void;
}

export function useWebSocket(): UseWebSocketReturn {
  const [connectionStatus, setConnectionStatus] = useState<'Connecting' | 'Open' | 'Closing' | 'Closed'>('Connecting');
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Determine the correct WebSocket protocol and URL
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      // Create WebSocket connection
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        console.log('WebSocket connected');
        setConnectionStatus('Open');
      };

      ws.current.onmessage = (event) => {
        const message: WebSocketMessage = {
          data: event.data,
          timeStamp: Date.now(),
        };
        setLastMessage(message);
      };

      ws.current.onclose = () => {
        console.log('WebSocket disconnected');
        setConnectionStatus('Closed');
      };

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus('Closed');
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnectionStatus('Closed');
    }

    // Cleanup function
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  const sendMessage = (message: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(message);
    } else {
      console.warn('WebSocket is not connected. Cannot send message:', message);
    }
  };

  return {
    lastMessage,
    connectionStatus,
    sendMessage,
  };
}
