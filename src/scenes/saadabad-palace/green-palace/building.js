// The pieces of the Green Palace's outside, in the order they are built (index.js fetches this file when the visitor comes near).
import * as walls from './walls.js';
import * as roof from './eave-roof.js';
import * as loggia from './loggia.js';
import * as portal from './portal.js';
import * as windows from './window.js';
import * as reliefs from './reliefs.js';
import * as lions from './lions.js';

export const PIECES = { walls: walls.steps, roof: roof.steps, loggia: loggia.steps, portal: portal.steps, window: windows.steps, reliefs: reliefs.steps, lions: lions.steps };
