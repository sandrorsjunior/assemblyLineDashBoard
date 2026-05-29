import React from 'react';

export default function CounterPanel({ basesProcessed, lidsProcessed }) {
  return (
    <div className="card" style={{ gridColumn: '1 / -1' }}>
      <h3>📊 Produção em Tempo Real</h3>
      <div className="counters-flex">
        <div className="counter-box">
          <div className="counter-value">{basesProcessed}</div>
          <span className="counter-label">Bases Processadas</span>
        </div>
        <div className="counter-box">
          <div className="counter-value">{lidsProcessed}</div>
          <span className="counter-label">Tampas (Lids) Processadas</span>
        </div>
      </div>
    </div>
  );
}