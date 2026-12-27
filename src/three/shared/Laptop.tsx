import type { ThreeElements } from "@react-three/fiber";
import type { ProjectImage } from "@/data/portfolio";
import { Box, C } from "./clay";
import { useScreenTexture } from "./screen";

type Props = ThreeElements["group"] & { image: ProjectImage; screenBg: string; screenFg: string; color?: string };

/** Laptop dengan layar 16:10. Lebar badan 3.3 satuan. */
export function Laptop({ image, screenBg, screenFg, color = C.cream, ...props }: Props) {
  const texture = useScreenTexture(image, screenBg, screenFg);
  return (
    <group {...props}>
      <Box size={[3.3, 0.16, 2.2]} r={0.08} color={color} position={[0, 0.08, 0]} />
      <Box size={[2.8, 0.05, 1.05]} r={0.025} color={C.navy} position={[0, 0.16, -0.25]} />
      <Box size={[0.95, 0.04, 0.6]} r={0.02} color={C.lilac} position={[0, 0.16, 0.7]} />
      <group position={[0, 0.14, -1.05]} rotation={[-0.22, 0, 0]}>
        <Box size={[3.3, 2.16, 0.14]} r={0.07} color={color} position={[0, 1.08, 0]} />
        <Box size={[3.12, 1.98, 0.04]} r={0.02} color={C.navy} position={[0, 1.08, 0.065]} />
        <mesh position={[0, 1.08, 0.088]}>
          <planeGeometry args={[2.96, 1.85]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
