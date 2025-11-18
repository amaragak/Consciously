// COMMENTED OUT: Other timer styles
// import AnalogTimer from './analog-timer';
// import DefaultTimer from './default-timer';
import ClaudeTimer from './claude-timer';
import LinearTimer from './linear-timer';
import { useAppSelector } from '@/store/hooks';

export default function Timer() {
  const timerStyle = useAppSelector(state => state.timer.timerStyle);
  switch (timerStyle) {
    // COMMENTED OUT: Other timer styles
    // case 'analog':
    //   return <AnalogTimer />;
    // case 'default':
    //   return <DefaultTimer />;
    case 'circular':
      return <ClaudeTimer />;
    case 'linear':
      return <LinearTimer />;
    default:
      return <ClaudeTimer />;
  }
}
