// What of Chogha Zanbil is only arithmetic and can be done beside the page (no three.js in here).
import { detail, crack } from './sheets.js';
import { brick } from './brick-texture.js';
import { both } from './core-height.js';
export const make = (name, ...args) => ({ detail, crack, brick, core: both })[name](...args);
