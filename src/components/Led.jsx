import React from 'react';

export default function Led({ on, isErrorColor = false }) {
  return (
    <div className={`led ${on ? (isErrorColor ? 'error' : 'on') : ''}`} />
  );
}