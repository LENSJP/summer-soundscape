import airplane from './sounds/airplane.mp3';
import cicadas from './sounds/cicadas.mp3';
import festival from './sounds/festival.mp3';
import pool from './sounds/pool.mp3';
import shavedIce from './sounds/shaved_ice.mp3';
import thunder from './sounds/thunder.mp3';
import wave from './sounds/wave.mp3';
import windChime from './sounds/wind_chime.mp3';

// In display order.
export const SOUNDS = [
  { id: 'cicadas', name: '蝉', url: cicadas },
  { id: 'wave', name: '波', url: wave },
  { id: 'thunder', name: '雷雨', url: thunder },
  { id: 'festival', name: '祭', url: festival },
  { id: 'windChime', name: '風鈴', url: windChime },
  { id: 'pool', name: 'プール', url: pool },
  { id: 'airplane', name: '飛行機', url: airplane },
  { id: 'shavedIce', name: 'かき氷', url: shavedIce },
] as const;

export type SoundId = (typeof SOUNDS)[number]['id'];
