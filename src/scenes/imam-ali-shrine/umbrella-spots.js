// Where the courtyard's umbrellas stand (b07): four a side, [x, z]. Their masts carry the lamps that light the paving by night.
export const umbrellaSpots = () => [-31, 31].flatMap((z) => [-13, 5, 23, 41].map((x) => [x, z]));
