import React, { useState, useEffect, useRef } from 'react';

// ==========================================
// ESTILOS VANILLA CSS (Sem Tailwind)
// ==========================================
const styles = `
  :root {
    --bg-main: #121212;
    --bg-card: #1e1e1e;
    --border: #333;
    --text-main: #ffffff;
    --text-dim: #aaaaaa;
    --led-on: #00ff00;
    --led-off: #3a3a3a;
    --led-error: #ff3333;
    --accent: #00e5ff;
  }

  body {
    margin: 0;
    font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    background-color: var(--bg-main);
    color: var(--text-main);
  }

  .dashboard {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
  }

  /* Header */
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: var(--bg-card);
    padding: 15px 25px;
    border-radius: 8px;
    border: 1px solid var(--border);
    margin-bottom: 25px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.3);
  }
  
  .header h1 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    letter-spacing: 1px;
  }

  .status-group {
    display: flex;
    gap: 15px;
  }

  .badge {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #000;
    padding: 8px 15px;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: bold;
    border: 1px solid var(--border);
  }

  /* Indicador LED */
  .led {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background-color: var(--led-off);
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.6);
    transition: all 0.15s ease-in-out;
  }
  
  .led.on {
    background-color: var(--led-on);
    box-shadow: 0 0 10px var(--led-on), inset 0 1px 2px rgba(255,255,255,0.4);
  }

  .led.error {
    background-color: var(--led-error);
    box-shadow: 0 0 10px var(--led-error), inset 0 1px 2px rgba(255,255,255,0.4);
  }

  /* Grid Principal */
  .main-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
  }

  /* Cartões (Cards) */
  .card {
    background-color: var(--bg-card);
    border-radius: 8px;
    padding: 20px;
    border: 1px solid var(--border);
    box-shadow: 0 4px 6px rgba(0,0,0,0.2);
  }

  .card h3 {
    margin-top: 0;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border);
    color: var(--text-dim);
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  /* Painel de Contadores */
  .counters-flex {
    display: flex;
    gap: 15px;
  }

  .counter-box {
    flex: 1;
    background-color: #000;
    padding: 20px;
    border-radius: 6px;
    text-align: center;
    border: 1px solid #222;
  }

  .counter-value {
    font-size: 3rem;
    font-family: 'Courier New', Courier, monospace;
    font-weight: bold;
    color: var(--accent);
    line-height: 1;
  }

  .counter-label {
    display: block;
    margin-top: 8px;
    font-size: 0.75rem;
    color: var(--text-dim);
    text-transform: uppercase;
  }

  /* Grelha de LEDs */
  .led-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
  }

  .led-item {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.9rem;
  }

  /* Botões de Comando */
  .btn-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .btn {
    background-color: #2a2a2a;
    color: var(--text-main);
    border: 1px solid #444;
    padding: 15px;
    border-radius: 6px;
    font-size: 0.9rem;
    font-weight: bold;
    cursor: pointer;
    text-transform: uppercase;
    transition: all 0.2s ease;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .btn:hover {
    background-color: #3a3a3a;
    border-color: #666;
  }

  .btn:active {
    transform: scale(0.98);
  }

  .btn.active-state {
    background-color: #004d1a;
    border-color: var(--led-on);
    color: var(--led-on);
  }
`;

// ==========================================
// COMPONENTES AUXILIARES
// ==========================================
const Led = ({ on, isErrorColor = false }) => (
  <div className={`led ${on ? (isErrorColor ? 'error' : 'on') : ''}`} />
);

const SensorItem = ({ label, value, isError = false }) => (
  <div className="led-item">
    <Led on={value} isErrorColor={isError} />
    <span>{label}</span>
  </div>
);

// ==========================================
// COMPONENTE PRINCIPAL (APP)
// ==========================================
export default function App() {
  // Estado Global
  const [isConnected, setIsConnected] = useState(false);
  const [tags, setTags] = useState({});
  const ws = useRef(null);
  const reconnectTimeout = useRef(null);

  // Configurações da API
  const API_URL = 'http://localhost:8000';
  const WS_URL = 'ws://localhost:8000/ws/telemetry';

  // Gerenciador do WebSocket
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
        // Bloqueio de segurança no Canvas para WebSockets mistos/inseguros (SecurityError)
        console.error("WebSocket bloqueado por restrições de segurança do ambiente:", err);
        setIsConnected(false);
      }
    };

    connectWebSocket();

    return () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.close();
      }
    };
  }, []);

  // Função para enviar comandos via API REST
  const sendCommand = async (tagName, value) => {
    try {
      const response = await fetch(`${API_URL}/api/commands`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tag: tagName,
          value: value
        }),
      });

      if (!response.ok) {
        console.error("Falha ao enviar comando", response.statusText);
      }
    } catch (error) {
      console.error("Erro de rede ao enviar comando (Pode estar bloqueado pelo Canvas):", error);
    }
  };

  // Helpers reforçados para obter valores com segurança e evitar erros de renderização (React Child)
  const getTag = (name) => Boolean(tags[name]);
  const getCounter = (name) => String(tags[name] || 0);

  return (
    <div className="dashboard">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      {/* HEADER */}
      <header className="header">
        <h1>🏭 Assembly Line Dashboard</h1>
        <div className="status-group">
          <div className="badge">
            <span>Factory I/O</span>
            <Led on={getTag('FactoryIO_Running')} />
          </div>
          <div className="badge">
            <span>API Telemetry</span>
            <Led on={isConnected} />
          </div>
        </div>
      </header>

      <div className="main-grid">

        {/* PAINEL DE CONTADORES */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>📊 Produção em Tempo Real</h3>
          <div className="counters-flex">
            <div className="counter-box">
              <div className="counter-value">{getCounter('Display_Bases_Counter')}</div>
              <span className="counter-label">Bases Processadas</span>
            </div>
            <div className="counter-box">
              <div className="counter-value">{getCounter('Display_Lids_Counter')}</div>
              <span className="counter-label">Tampas (Lids) Processadas</span>
            </div>
          </div>
        </div>

        {/* SENSORES DAS BASES */}
        <div className="card">
          <h3>🟢 Sensores de Bases</h3>
          <div className="led-grid">
            <SensorItem label="Base at Entry" value={getTag('Sen_Bases_At_Entry')} />
            <SensorItem label="Base at Exit" value={getTag('Sen_Bases_At_Exit')} />
            <SensorItem label="Center Busy" value={getTag('Sen_Bases_Center_Busy')} />
            <SensorItem label="Center Error" value={getTag('Sen_Bases_Center_Error')} isError={true} />
            <SensorItem label="Base at Exit" value={getTag('Sen_Bases_At_Exit')} />
            <SensorItem label="Base Center Busy" value={getTag('Sen_Bases_Center_Busy')} />
            <SensorItem label="Base Center Error" value={getTag('Sen_Bases_Center_Error')} />

            <SensorItem label="Act Bases Produce Lids" value={getTag('Act_Bases_Produce_Lids')} />
            <SensorItem label="Act Bases Reset" value={getTag('Act_Bases_Reset')} />
            <SensorItem label="Act Bases Start" value={getTag('Act_Bases_Start')} />
            <SensorItem label="Act Bases Stop" value={getTag('Act_Bases_Stop')} />
            <SensorItem label="Act Bases Emitter" value={getTag('Act_Bases_Emitter')} />
            <SensorItem label="Act Bases Exit Conv 1" value={getTag('Act_Bases_Exit_Conv_1')} />
            <SensorItem label="Act Bases Exit Conv 2" value={getTag('Act_Bases_Exit_Conv_2')} />
            <SensorItem label="Act Bases Raw Conv" value={getTag('Act_Bases_Raw_Conv')} />

          </div>
        </div>

        {/* SENSORES DAS TAMPAS (LIDS) */}
        <div className="card">
          <h3>🔵 Sensores de Tampas (Lids)</h3>
          <div className="led-grid">
            <SensorItem label="Lid at Entry" value={getTag('Sen_Lids_At_Entry')} />
            <SensorItem label="Lid at Exit" value={getTag('Sen_Lids_At_Exit')} />
            <SensorItem label="Center Busy" value={getTag('Sen_Lids_Center_Busy')} />
            <SensorItem label="Center Error" value={getTag('Sen_Lids_Center_Error')} isError={true} />
            
            <SensorItem label="Lids at Entry" value={getTag('Sen_Lids_At_Entry')} />
            <SensorItem label="Lids at Exit" value={getTag('Sen_Lids_At_Exit')} />
            <SensorItem label="Lids Center Busy" value={getTag('Sen_Lids_Center_Busy')} />
            <SensorItem label="Lids Center Error" value={getTag('Sen_Lids_Center_Error')} />
            <SensorItem label="Act Lids Produce Lids" value={getTag('Act_Lids_Produce_Lids')} />
            <SensorItem label="Act Lids Reset" value={getTag('Act_Lids_Reset')} />
            <SensorItem label="Act Lids Start" value={getTag('Act_Lids_Start')} />
            <SensorItem label="Act Lids Stop" value={getTag('Act_Lids_Stop')} />
            <SensorItem label="Act Lids Emitter" value={getTag('Act_Lids_Emitter')} />
            <SensorItem label="Act Lids Exit Conv 1" value={getTag('Act_Lids_Exit_Conv_1')} />
            <SensorItem label="Act Lids Exit Conv 2" value={getTag('Act_Lids_Exit_Conv_2')} />
            <SensorItem label="Act Lids Raw Conv" value={getTag('Act_Lids_Raw_Conv')} />
          </div>
        </div>

        {/* PAINEL DE COMANDOS / ATUADORES */}
        <div className="card">
          <h3>🎛️ Painel de Comando Web</h3>
          <div className="btn-grid">
            {/* O web_control funciona como um switch de ligar/desligar */}
            <button
              className={`btn ${getTag('web_control') ? 'active-state' : ''}`}
              onClick={() => sendCommand('web_control', !getTag('web_control'))}
            >
              Master Web Control (M0.1)
              <Led on={getTag('web_control')} />
            </button>

            {/* Botões de pulso (acionam quando clicamos) */}
            
          </div>
        </div>

      </div>
    </div>
  );
}