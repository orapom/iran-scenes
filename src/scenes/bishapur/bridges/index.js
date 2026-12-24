// The bridges and what stands E of the town, fetched by gate.js, with the stone they are laid of.
import { stoneMat } from '../mats.js';
import { faceStoneMat } from '../palace/face-stone-material.js';
export { rubbleBridge } from './rubble-bridge.js';
export { gabriRuin } from './gabri-ruin.js';
export { roadBridge } from './road-bridge.js';
export { mouthBank } from './mouth-bank.js';
export { eastToday } from './east.js';
// lime and ash mortar: greyer than the palace's gypsum (report I, p. 30)
export const kit = (detail) => { const core = stoneMat(detail, '#f4ecde', { scale: 1.7, amp: 0.85, bump: 0.85, roughness: 0.97, vertexColors: true, bounce: true }); core.side = 2; return { detail, core, stone: faceStoneMat(detail) }; };
