import { SplashScreen } from '@/screens/SplashScreen';

export type AnimatedSplashOverlayProps = {
  onFinish?: () => void;
};

export function AnimatedSplashOverlay({ onFinish }: AnimatedSplashOverlayProps) {
  return <SplashScreen onFinish={onFinish ?? (() => undefined)} />;
}
