// A set with nobody in it is not handed to the graphics card (27 Dec 2026). three.js draws nothing for it, but gets everything ready all the same: the program, its numbers, its lists. Kazerun's bazaar has 430 of them
// in view (people, trees and cars at the distances where none stand): 6.3 ms of 28 a picture on a real phone, 34 pictures a second instead of 38. The picture is the same. Asked at the last moment,
// so that a set which fills itself while it is being drawn (onBeforeRender, onBeforeShadow) is seen full; its shapes go to the card and its shader is made ahead as before (warm.js).
//   noEmpty(renderer)   after everybody else who stands in renderBufferDirect (fit.js); ?empty=1 as three.js does it
export function noEmpty(renderer) {
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('empty') === '1') return;
  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    if (object.isInstancedMesh ? object.count === 0 : object.isBatchedMesh ? object._multiDrawCount === 0 : geometry.isInstancedBufferGeometry && geometry.instanceCount === 0) return;
    draw.call(this, camera, scene, geometry, material, object, group);
  };
}
