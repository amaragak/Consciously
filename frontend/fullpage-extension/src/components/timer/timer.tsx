import AnalogTimer from './analog-timer';
import DefaultTimer from './default-timer';
import { useAppSelector } from '@/store/hooks';

export default function Timer() {
  const timerStyle = useAppSelector(state => state.timer.timerStyle);
  return timerStyle === 'analog' ? <AnalogTimer /> : <DefaultTimer />;
}
