import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

/**
 * Pure zero-dependency static BufferGeometry merger for Three.js r160.
 * - Normalizes indexed vs non-indexed geometries and bakes optional Matrix4 transforms.
 * - Preserves position, normal, uv, and optional per-entry vertex colors (`vertexColors = true`).
 * - Supports both single-material merges (`useGroups = false`) and multi-material
 *   grouped merges (`useGroups = true`).
 */
export function mergeStaticGeometries(entries, opts = {}) {
  const useGroups = typeof opts === 'boolean' ? opts : !!opts.useGroups;
  const includeColors = typeof opts === 'object' && !!opts.vertexColors;

  const prepared = [];
  let totalVerts = 0;
  const tmpColor = new THREE.Color();

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const srcGeo = entry && entry.geometry ? entry.geometry : entry;
    if (!srcGeo || !srcGeo.attributes || !srcGeo.attributes.position) continue;

    let g = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
    if (entry && entry.matrix) {
      g.applyMatrix4(entry.matrix);
    }
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }

    const posAttr = g.attributes.position;
    const count = posAttr.count;
    const normAttr = g.attributes.normal;
    const uvAttr = g.attributes.uv;
    const materialIndex = (entry && typeof entry.materialIndex === 'number') ? entry.materialIndex : i;

    let colorRGB = null;
    if (includeColors) {
      tmpColor.set(entry && entry.color !== undefined ? entry.color : 0xffffff);
      colorRGB = [tmpColor.r, tmpColor.g, tmpColor.b];
    }

    prepared.push({ g, posAttr, normAttr, uvAttr, count, materialIndex, colorRGB });
    totalVerts += count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = includeColors ? new Float32Array(totalVerts * 3) : null;

  const merged = new THREE.BufferGeometry();
  let offset = 0;

  for (const item of prepared) {
    const { g, posAttr, normAttr, uvAttr, count, materialIndex, colorRGB } = item;
    for (let v = 0; v < count; v++) {
      const i3 = (offset + v) * 3;
      const i2 = (offset + v) * 2;
      positions[i3]     = posAttr.getX(v);
      positions[i3 + 1] = posAttr.getY(v);
      positions[i3 + 2] = posAttr.getZ(v);

      normals[i3]     = normAttr.getX(v);
      normals[i3 + 1] = normAttr.getY(v);
      normals[i3 + 2] = normAttr.getZ(v);

      if (uvAttr) {
        uvs[i2]     = uvAttr.getX(v);
        uvs[i2 + 1] = uvAttr.getY(v);
      }
      if (colors && colorRGB) {
        colors[i3]     = colorRGB[0];
        colors[i3 + 1] = colorRGB[1];
        colors[i3 + 2] = colorRGB[2];
      }
    }
    if (useGroups) {
      merged.addGroup(offset, count, materialIndex);
    }
    offset += count;
    g.dispose();
  }

  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) {
    merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Helper to construct a Matrix4 from position, euler rotation, and optional scale.
 */
export function makeTransformMatrix(pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0] || 0, rot[1] || 0, rot[2] || 0, 'XYZ'));
  m.compose(
    new THREE.Vector3(pos[0] || 0, pos[1] || 0, pos[2] || 0),
    q,
    new THREE.Vector3(scale[0] ?? 1, scale[1] ?? 1, scale[2] ?? 1)
  );
  return m;
}
