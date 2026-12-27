import { useLayoutEffect, useRef } from "react";
import { type BufferGeometry, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { C, clay, latheGeometry } from "./clay";

const trunk = latheGeometry([[0, 0], [0.13, 0], [0.09, 0.2], [0.07, 0.6], [0, 0.6]], 10);
const crown = latheGeometry(
  [[0, 0.42], [0.36, 0.46], [0.5, 0.6], [0.48, 0.78], [0.38, 0.9], [0.42, 1.0], [0.38, 1.18], [0.27, 1.3], [0.28, 1.42], [0.2, 1.6], [0, 1.68]],
  16,
);

function Layer({ geometry, color, items }: { geometry: BufferGeometry; color: string; items: TreeItem[] }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new Matrix4();
    const q = new Quaternion();
    items.forEach(([x, z, s], i) => mesh.setMatrixAt(i, m.compose(new Vector3(x, 0, z), q, new Vector3(s, s, s))));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[geometry, clay(color), items.length]} castShadow receiveShadow />;
}

/** [x, z, skala] */
export type TreeItem = [number, number, number];

export function Trees({ items, color = C.leaf }: { items: TreeItem[]; color?: string }) {
  return (
    <>
      <Layer geometry={trunk} color={C.maroon} items={items} />
      <Layer geometry={crown} color={color} items={items} />
    </>
  );
}
