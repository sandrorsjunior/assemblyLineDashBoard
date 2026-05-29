import { useState, useEffect, useRef } from 'react';

const API_URL = 'http://localhost:8000';
const WS_URL = 'ws://localhost:8000/ws/telemetry';

export default function useTelemetry() {
  const [isConnected, setIsConnected] = useState(false);
  const [tags, setTags] = useState({});
  const ws = useRef(null);
  const reconnectTimeout = useRef(null);

  useEffect(() => {
    const connectWebSocket = () => {
      console.log("A tentar conectar ao WebSocket...");
      try {
        ws.current = new WebSocket(WS_URL);

        ws.current.onopen = () => {
          console.log("WebSocket Conectado!");
          setIsConnected(true);
        };

        ws.current.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data && data.tags) {
              setTags((prevTags) => ({ ...prevTags, ...data.tags }));
            }
          } catch (error) {
            console.error("Erro ao ler JSON da telemetria", error);
          }
        };

        ws.current.onclose = () => {
          console.log("WebSocket Desconectado. A tentar reconectar em 3s...");
          setIsConnected(false);
          reconnectTimeout.current = setTimeout(connectWebSocket, 3000);
        };

        ws.current.onerror = (err) => {
          console.error("Erro no WebSocket:", err);
        };
      } catch (err) {
        console.error("WebSocket bloqueado por restrições de segurança do ambiente:", err);
        setIsConnected(false);
      }
    };

    connectWebSocket();

    return () => {
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.close();
      }
    };
  }, []);

  const sendCommand = async (tagName, value) => {
    try {
      const response = await fetch(`${API_URL}/api/commands`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tag: tagName, value: value }),
      });
      if (!response.ok) console.error("Falha ao enviar comando", response.statusText);
    } catch (error) {
      console.error("Erro de rede ao enviar comando:", error);
    }
  };

  return { tags, isConnected, sendCommand };
}