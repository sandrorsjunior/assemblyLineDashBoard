import React from 'react';
import Led from './Led';

export default function SensorItem({ label, value, isError = false }) {
  return (
    <div className="led-item">
      <Led on={value} isErrorColor={isError} />
      <span>{label}</span>
    </div>
  );
}