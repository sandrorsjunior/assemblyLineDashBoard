import React from 'react';
import './App.css';
import useTelemetry from './useTelemetry';
import Header from './components/Header';
import CounterPanel from './components/CounterPanel';
import SensorPanel from './components/SensorPanel';
import ControlPanel, { ButtonOfCommand } from './components/ControlPanel';
import ApiForm from './components/ApiForm';

export default function App() {
  const { tags, isConnected, sendCommand } = useTelemetry();

  const getTag = (name) => Boolean(tags[name]);
  const getCounter = (name) => String(tags[name] || 0);

  const baseSensors = [
    { label: 'Base at Entry', value: getTag('Sen_Bases_At_Entry') },
    { label: 'Base at Exit', value: getTag('Sen_Bases_At_Exit') },
    { label: 'Center Busy', value: getTag('Sen_Bases_Center_Busy') },
    { label: 'Center Error', value: getTag('Sen_Bases_Center_Error'), isError: true },
    { label: 'Act Bases Produce Lids', value: getTag('Act_Bases_Produce_Lids') },
    { label: 'Act Bases Reset', value: getTag('Act_Bases_Reset') },
    { label: 'Act Bases Start', value: getTag('Act_Bases_Start') },
    { label: 'Act Bases Stop', value: getTag('Act_Bases_Stop') },
    { label: 'Act Bases Emitter', value: getTag('Act_Bases_Emitter') },
    { label: 'Act Bases Exit Conv 1', value: getTag('Act_Bases_Exit_Conv_1') },
    { label: 'Act Bases Exit Conv 2', value: getTag('Act_Bases_Exit_Conv_2') },
    { label: 'Act Bases Raw Conv', value: getTag('Act_Bases_Raw_Conv') },
  ];

  const lidSensors = [
    { label: 'Lid at Entry', value: getTag('Sen_Lids_At_Entry') },
    { label: 'Lid at Exit', value: getTag('Sen_Lids_At_Exit') },
    { label: 'Center Busy', value: getTag('Sen_Lids_Center_Busy') },
    { label: 'Center Error', value: getTag('Sen_Lids_Center_Error'), isError: true },
    { label: 'Act Lids Produce Lids', value: getTag('Act_Lids_Produce_Lids') },
    { label: 'Act Lids Reset', value: getTag('Act_Lids_Reset') },
    { label: 'Act Lids Start', value: getTag('Act_Lids_Start') },
    { label: 'Act Lids Stop', value: getTag('Act_Lids_Stop') },
    { label: 'Act Lids Emitter', value: getTag('Act_Lids_Emitter') },
    { label: 'Act Lids Exit Conv 1', value: getTag('Act_Lids_Exit_Conv_1') },
    { label: 'Act Lids Exit Conv 2', value: getTag('Act_Lids_Exit_Conv_2') },
    { label: 'Act Lids Raw Conv', value: getTag('Act_Lids_Raw_Conv') },
  ];

  const btns = [
    {
      type_btn: 'toggle',
      name: 'on_off',
      label: 'ON/OFF Factory',
      isActive: getTag('on_off'),
      onClick: () => sendCommand('on_off', !getTag('on_off')),
    },
    {
      type_btn: 'toggle',
      name: 'part_type_Lids',
      label: 'Green Part Type ',
      isActive: tags['part_type_Lids'] === 32? true : false,
      onClick: () => sendCommand('part_type_Lids', 32),
    },
    {
      type_btn: 'toggle',
      name: 'part_type_Bases',
      label: 'Blue Part Type ',
      isActive: tags['part_type_Bases'] === 16? true : false,
      onClick: () => sendCommand('part_type_Bases', 16),
    },
    {
      type_btn: 'textField',
      name: 'quantite_part_type',
      label: 'N Part Type',
      isActive: false,
      onClick: sendCommand,
    },
  ];

  return (
    <div className="dashboard">
      <Header isFactoryRunning={getTag('FactoryIO_Running')} isApiConnected={isConnected} />
      <div className="main-grid">
        <CounterPanel
          basesProcessed={getCounter('Display_Bases_Counter')}
          lidsProcessed={getCounter('Display_Lids_Counter')}
        />
        {console.log(tags['quantite_part_type'])}
        <SensorPanel title="🟢 Sensores de Bases" sensors={baseSensors} />
        <SensorPanel title="🔵 Sensores de Tampas (Lids)" sensors={lidSensors} />
        
        <ControlPanel btns={btns} />
      </div>

      <ApiForm sendCommand={sendCommand} />
      
    </div>
  );
}