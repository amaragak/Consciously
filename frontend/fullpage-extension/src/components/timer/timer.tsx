import AnalogTimer from './analog-timer';
import DefaultTimer from './default-timer';
import ClaudeTimer from './claude-timer';
import { useAppSelector } from '@/store/hooks';

export default function Timer() {
  const timerStyle = useAppSelector(state => state.timer.timerStyle);
  switch (timerStyle) {
    case 'analog':
      return <AnalogTimer />;
    case 'claudetimer':
      return <ClaudeTimer />;
    case 'default':
    default:
      return <DefaultTimer />;
  }
}
