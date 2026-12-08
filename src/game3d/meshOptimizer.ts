import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface MergeStaticOptions {
  /** Subtrees or individual meshes that must stay separate (animated doors, beacons, NPCs, roofs). */
  excludeObjects?: Set<THREE.Object3D>;
  /** Materials that are mutated at runtime (window glow, bulb emissive, water bump, soil moisture). */
  excludeMaterials?: Set<THREE.Material>;
  /** Lock matrixAutoUpdate = false on merged meshes (default true). */
  freeze?: boolean;
}

export interface MergeStats {
  sourceMeshes: number;
  mergedMeshes: number;
}

function texSig(tex: THREE.Texture | null | undefined): string {
  if (!tex) return '0';
  return `${tex.uuid}:${tex.repeat.x.toFixed(3)}x${tex.repeat.y.toFixed(3)}:${tex.offset.x.toFixed(3)}x${tex.offset.y.toFixed(3)}:${tex.rotation.toFixed(3)}`;
}

function materialHasTexture(mat: THREE.Material): boolean {
  const m = mat as THREE.MeshStandardMaterial & THREE.MeshBasicMaterial;
  return Boolean(
    m.map ||
    m.bumpMap ||
    m.normalMap ||
    m.roughnessMap ||
    m.metalnessMap ||
    m.emissiveMap ||
    m.alphaMap ||
    m.aoMap
  );
}

function getMaterialSignature(mat: THREE.Material): string {
  const m = mat as THREE.MeshStandardMaterial & THREE.MeshBasicMaterial & THREE.MeshPhongMaterial;
  const parts: string[] = [
    m.type,
    m.transparent ? 'T1' : 'T0',
    m.opacity.toFixed(3),
    m.depthWrite ? 'DW1' : 'DW0',
    m.depthTest ? 'DT1' : 'DT0',
    m.alphaTest.toFixed(3),
    `S${m.side}`,
    m.vertexColors ? 'VC1' : 'VC0',
    m.wireframe ? 'W1' : 'W0',
    m.polygonOffset ? `PO1:${m.polygonOffsetFactor}:${m.polygonOffsetUnits}` : 'PO0',
  ];

  if (m.color) parts.push(`C:${m.color.getHexString()}`);
  if (m.emissive) parts.push(`E:${m.emissive.getHexString()}:${(m.emissiveIntensity ?? 1).toFixed(3)}`);
  if (typeof m.roughness === 'number') parts.push(`R:${m.roughness.toFixed(3)}`);
  if (typeof m.metalness === 'number') parts.push(`M:${m.metalness.toFixed(3)}`);
  if (typeof m.flatShading === 'boolean') parts.push(m.flatShading ? 'FS1' : 'FS0');
  if (typeof m.bumpScale === 'number') parts.push(`BS:${m.bumpScale.toFixed(3)}`);
  if (typeof m.envMapIntensity === 'number') parts.push(`EM:${m.envMapIntensity.toFixed(3)}`);
  if (typeof m.toneMapped === 'boolean') parts.push(m.toneMapped ? 'TM1' : 'TM0');

  parts.push(
    texSig(m.map),
    texSig(m.bumpMap),
    texSig(m.normalMap),
    texSig(m.roughnessMap),
    texSig(m.metalnessMap),
    texSig(m.emissiveMap),
    texSig(m.alphaMap),
    texSig(m.aoMap)
  );

  return parts.join('|');
}

function flipTriangleWinding(geo: THREE.BufferGeometry): void {
  const attrs = ['position', 'normal', 'uv', 'color'] as const;
  for (const name of attrs) {
    const attr = geo.getAttribute(name);
    if (!attr) continue;
    const itemSize = attr.itemSize;
    const arr = attr.array as Float32Array;
    for (let i = 0; i + 2 < attr.count; i += 3) {
      const idx1 = (i + 1) * itemSize;
      const idx2 = (i + 2) * itemSize;
      for (let k = 0; k < itemSize; k++) {
        const tmp = arr[idx1 + k];
        arr[idx1 + k] = arr[idx2 + k];
        arr[idx2 + k] = tmp;
      }
    }
    attr.needsUpdate = true;
  }
}

export function freezeStaticHierarchy(obj: THREE.Object3D, disableCastShadow = false): void {
  obj.updateMatrixWorld(true);
  obj.traverse((child) => {
    child.matrixAutoUpdate = false;
    child.updateMatrix();
    if (disableCastShadow && (child as THREE.Mesh).isMesh) {
      child.castShadow = false;
    }
  });
}

/**
 * Merges compatible static meshes inside `root` into fewer draw calls.
 * Preserves shadow settings, materials, UVs, mirrored transforms, and keeps excluded dynamic subtrees intact.
 */
export function mergeStaticGroup(root: THREE.Object3D, options: MergeStaticOptions = {}): MergeStats {
  const { excludeObjects, excludeMaterials, freeze = true } = options;

  root.updateMatrixWorld(true);
  const invRootWorld = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const relMatrix = new THREE.Matrix4();

  const candidateMeshes: THREE.Mesh[] = [];
  const visit = (obj: THREE.Object3D) => {
    if (obj !== root && (!obj.visible || excludeObjects?.has(obj))) return;
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (
        !(mesh as THREE.InstancedMesh).isInstancedMesh &&
        !(mesh as THREE.SkinnedMesh).isSkinnedMesh &&
        mesh.geometry &&
        mesh.geometry.getAttribute('position') &&
        mesh.material &&
        !Array.isArray(mesh.material) &&
        !excludeMaterials?.has(mesh.material)
      ) {
        candidateMeshes.push(mesh);
      }
    }
    for (let i = 0; i < obj.children.length; i++) {
      visit(obj.children[i]);
    }
  };
  visit(root);

  if (candidateMeshes.length <= 1) {
    if (freeze) freezeStaticHierarchy(root);
    return { sourceMeshes: candidateMeshes.length, mergedMeshes: candidateMeshes.length };
  }

  interface MergeBucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    meshes: THREE.Mesh[];
    matrices: THREE.Matrix4[];
  }

  const buckets = new Map<string, MergeBucket>();
  for (const mesh of candidateMeshes) {
    const mat = mesh.material as THREE.Material;
    const key = `${getMaterialSignature(mat)}#C${mesh.castShadow ? 1 : 0}#R${mesh.receiveShadow ? 1 : 0}`;
    relMatrix.multiplyMatrices(invRootWorld, mesh.matrixWorld);

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mat,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        meshes: [],
        matrices: [],
      };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(mesh);
    bucket.matrices.push(relMatrix.clone());
  }

  let mergedCount = 0;
  const newMergedMeshes: THREE.Mesh[] = [];

  for (const bucket of buckets.values()) {
    // Skip merging single-mesh buckets unless they sit inside deep nested empty wrapper groups
    if (bucket.meshes.length === 1 && bucket.meshes[0].parent === root) {
      if (freeze) {
        bucket.meshes[0].matrixAutoUpdate = false;
        bucket.meshes[0].updateMatrix();
      }
      mergedCount += 1;
      continue;
    }

    const useUv = materialHasTexture(bucket.material);
    const useVertexColor = Boolean(bucket.material.vertexColors);
    const preparedGeoms: THREE.BufferGeometry[] = [];

    for (let i = 0; i < bucket.meshes.length; i++) {
      const srcMesh = bucket.meshes[i];
      const mat4 = bucket.matrices[i];
      const g = srcMesh.geometry.index ? srcMesh.geometry.toNonIndexed() : srcMesh.geometry.clone();

      // Strip extraneous attributes that can prevent mergeGeometries from matching
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName === 'position' || attrName === 'normal') continue;
        if (attrName === 'uv' && useUv) continue;
        if (attrName === 'color' && useVertexColor) continue;
        g.deleteAttribute(attrName);
      }

      if (!g.getAttribute('normal')) {
        g.computeVertexNormals();
      }

      const posCount = g.getAttribute('position').count;
      if (useUv && !g.getAttribute('uv')) {
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posCount * 2), 2));
      }
      if (useVertexColor && !g.getAttribute('color')) {
        const colArr = new Float32Array(posCount * 3);
        colArr.fill(1);
        g.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
      }

      g.applyMatrix4(mat4);
      if (mat4.determinant() < 0) {
        flipTriangleWinding(g);
      }

      preparedGeoms.push(g);
    }

    const combined = mergeGeometries(preparedGeoms, false);
    for (const pg of preparedGeoms) {
      pg.dispose();
    }

    if (!combined) {
      mergedCount += bucket.meshes.length;
      continue;
    }

    combined.computeBoundingBox();
    combined.computeBoundingSphere();

    // Remove original source meshes and prune empty wrapper groups
    for (const srcMesh of bucket.meshes) {
      let curParent = srcMesh.parent;
      srcMesh.removeFromParent();
      while (curParent && curParent !== root && curParent.children.length === 0 && !excludeObjects?.has(curParent)) {
        const nextParent = curParent.parent;
        curParent.removeFromParent();
        curParent = nextParent;
      }
    }

    const mergedMesh = new THREE.Mesh(combined, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    if (freeze) {
      mergedMesh.matrixAutoUpdate = false;
      mergedMesh.updateMatrix();
    }
    newMergedMeshes.push(mergedMesh);
    mergedCount += 1;
  }

  for (const m of newMergedMeshes) {
    root.add(m);
  }

  if (freeze) {
    root.matrixAutoUpdate = false;
    root.updateMatrix();
    for (let i = 0; i < root.children.length; i++) {
      const ch = root.children[i];
      if (!excludeObjects?.has(ch)) {
        freezeStaticHierarchy(ch);
      }
    }
  }

  return {
    sourceMeshes: candidateMeshes.length,
    mergedMeshes: mergedCount,
  };
}
