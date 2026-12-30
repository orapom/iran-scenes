// The 3D map's colours, by day and by night: each kind's own, pale and quiet, a little of the real material in it.
import { Color } from 'three';

const DAY = {
  building: '#f3e4cb', tower: '#efd7b2', wall: '#dcc19a', gate: '#f0cf9c', roof: '#ecd6b2', room: '#f8e7cb', hall: '#f8dcae', iwan: '#f1c48f',
  court: '#f8efd9', terrace: '#ead9b4', garden: '#adcb8e', park: '#bcd59f', hill: '#d6c7a6', water: '#5fb2d8', fountain: '#b4cdd0', stair: '#e8c99a', street: '#ffffff', path: '#fbf4e4', area: '#ddd6c6',
  poche: '#d0b48b', kerb: '#efe2ca', tree: '#7faa66', trunk: '#a98f70', plate: '#e6e1d3', line: '#6f573b', lineSoft: '#a8946f', none: '#8b8577', land0: '#cbd7b2', land1: '#c9b697', land2: '#fdfcf9',
};
const NIGHT = {
  building: '#5b6d8a', tower: '#6b7a94', wall: '#5e6b82', gate: '#80786c', roof: '#64768f', room: '#5c6474', hall: '#6e6a68', iwan: '#7c7060',
  court: '#3b485e', terrace: '#364458', garden: '#2c4a42', park: '#2a443f', hill: '#3a4450', water: '#2f6f96', fountain: '#48616c', stair: '#6b675f', street: '#4d5b72', path: '#445068', area: '#333f52',
  poche: '#7f8ba0', kerb: '#566379', tree: '#3d6654', trunk: '#4a4a4c', plate: '#1d2838', line: '#a9bfdf', lineSoft: '#5f7596', none: '#8fa0b8', land0: '#2a433d', land1: '#48525f', land2: '#a3b2cb',
};
const cache = new Map();
export function tint(theme, key) { const k = theme + key; if (!cache.has(k)) cache.set(k, new Color((theme === 'night' ? NIGHT : DAY)[key] || (key[0] === '#' ? key : (theme === 'night' ? NIGHT : DAY).area))); return cache.get(k); }
// an area's own `fill`, laid over the kind's colour: kept as it is by day, dimmed by night
export function fillOf(theme, hex) { const k = theme + '=' + hex; if (!cache.has(k)) { const c = new Color(hex); if (theme === 'night') c.lerp(new Color('#1b2536'), 0.42); cache.set(k, c); } return cache.get(k); }
export const LOOK = {
  day: { sun: 1.75, sunC: '#fff4e2', sky: 1.75, skyC: '#ffffff', ground: '#d9cdb8', plate: 0.84, line: 0.66, haze: '#efe9dc' },
  night: { sun: 1.5, sunC: '#dfe9ff', sky: 1.6, skyC: '#cfdcf6', ground: '#3a4660', plate: 0.8, line: 0.7, haze: '#141d2b' },
};
