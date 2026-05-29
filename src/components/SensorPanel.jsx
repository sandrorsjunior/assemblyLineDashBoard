import React from 'react';
import SensorItem from './SensorItem';

export default function SensorPanel({ title, sensors }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <div className="led-grid">
        {sensors.map((sensor, idx) => (
          <SensorItem 
            key={idx} 
            label={sensor.label} 
            value={sensor.value} 
            isError={sensor.isError} 
          />
        ))}
      </div>
    </div>
  );
}