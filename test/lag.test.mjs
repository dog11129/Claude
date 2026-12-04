// Ruckeln in den Insel-Erweiterungen: durchsichtig gemachte Bäume kehren zum normalen Material zurück
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { seeThrough } from '../src/world-extra6.js';

test('Baum zwischen Kamera und Figur wird durchsichtig – danach wieder normal (nicht dauerhaft transparent)', () => {
  const orig = new THREE.MeshLambertMaterial(), tree = new THREE.Group(), leaf = new THREE.Mesh(new THREE.BoxGeometry(), orig);
  tree.add(leaf); tree.position.set(0, 0, 3);
  const g = { userData: { occ: [tree] } }, world = { camera: { position: new THREE.Vector3(0, 8, 10) } };
  const frames = (me, n) => { for (let i = 0; i < n; i++) seeThrough(world, g, me, 0.05); };
  frames({ x: 0, z: 0 }, 40); // Baum steht im Blick
  assert.notEqual(leaf.material, orig);
  assert.ok(leaf.material.transparent && leaf.material.opacity < 0.4);
  frames({ x: 20, z: 0 }, 60); // weggegangen
  assert.equal(leaf.material, orig);
  assert.equal(orig.transparent, false);
  frames({ x: 0, z: 0 }, 40); // wieder dahinter: dieselbe Kopie, keine neue
  assert.ok(leaf.material.transparent && leaf.material !== orig);
});
