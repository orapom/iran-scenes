// May this page send anything? Not without a receiver, not when the browser asks not to be followed (Do Not Track, Global Privacy Control), not when the visitor has turned it off,
// and not where that choice could not be kept. The switch lies in this browser alone (localStorage).
import { RECEIVER } from './address.js';
const KEY = 'iran-scenes.visits';
export const there = () => !!RECEIVER;
export const asked = () => navigator.doNotTrack === '1' || globalThis.doNotTrack === '1' || navigator.globalPrivacyControl === true;
export const isOn = () => { try { localStorage.setItem(`${KEY}?`, '1'); localStorage.removeItem(`${KEY}?`); return localStorage.getItem(KEY) !== 'off'; } catch { return false; } };
export const turn = (on) => { try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'off'); } catch { /* then it is off (isOn) */ } };
export const may = () => there() && !asked() && isOn();
export { RECEIVER };
