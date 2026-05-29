import React from 'react';
import { useState } from 'react';
import Led from './Led';


export const ButtonWithTextField = ({ label, value, isActive, sendCommand }) => {
  const [inputValue, setInputValue] = useState(value);

  const onChange = (event) => {
    setInputValue(event.target.value);
  };

  const sendCommandCall = () => {
    sendCommand('quantite_part_type', inputValue)
  }

  return (
    <button className={`btn ${isActive ? 'active-state' : ''}`} >
      {label}
      <input type="number" value={inputValue} onChange={onChange} />
      <button style={{ marginLeft: '5px' }} onClick={sendCommandCall}>Send</button>
    </button>
  );
}

export const ButtonOfCommand = ({ type_btn, label, isActive, onClick }) => {
  return (
    type_btn === 'toggle' ? (
      <button
        className={`btn ${isActive ? 'active-state' : ''}`}
        onClick={onClick}
      >
        {label}
        <Led on={isActive} />
      </button>
    ) : type_btn === 'textField' ? (
      <ButtonWithTextField
        label={label}
        isActive={isActive}
        sendCommand={onClick}
      />
    ) : null
  );
}



export default function ControlPanel({ btns }) {
  return (
    <div className="card">
      <h3>🎛️ Painel de Comando Web</h3>
      <div className="btn-grid">
        {
          btns.map((btn) => {
            return (
              <ButtonOfCommand
                key={btn.name}
                type_btn={btn.type_btn}
                label={btn.label}
                isActive={btn.isActive}
                onClick={btn.onClick}
              />
            );
          })
        }
      </div>
    </div>
  );
}
