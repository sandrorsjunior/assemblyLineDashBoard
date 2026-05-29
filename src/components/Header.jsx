import React from 'react';
import Led from './Led';

export default function Header({ isFactoryRunning, isApiConnected }) {
  return (
    <header className="header">
      <h1>🏭 Assembly Line Dashboard</h1>
      <div className="status-group">
        <div className="badge">
          <span>Factory I/O</span>
          <Led on={isFactoryRunning} />
        </div>
        <div className="badge">
          <span>API Telemetry</span>
          <Led on={isApiConnected} />
        </div>
      </div>
    </header>
  );
}