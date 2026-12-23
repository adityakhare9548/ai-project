import type { CSSProperties, FC } from 'react';

export interface BalatroProps {
  color1?: string;
  color2?: string;
  color3?: string;
  contrast?: number;
  lighting?: number;
  swirl?: number;
  speed?: number;
  rotationSpeed?: number;
  scale?: number;
  detail?: number;
  offset?: [number, number];
  pixelSize?: number;
  crt?: number;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  clickSwirl?: boolean;
  intro?: boolean;
  lightMode?: boolean;
  opacity?: number;
  maxDevicePixelRatio?: number;
  className?: string;
  style?: CSSProperties;
}

declare const Balatro: FC<BalatroProps>;
export default Balatro;

