import { useState } from 'react';
import VideoPlayer1, { VideoPlayerProps } from './video-player-1';
import VideoPlayer2 from './video-player-2';
import VideoPlayer3 from './video-player-3';
import VideoPlayer4 from './video-player-4';

const typeOptions = [
  { label: 'Type 1', value: '1' },
  { label: 'Type 2', value: '2' },
  { label: 'Type 3', value: '3' },
  { label: 'Type 4', value: '4' },
];

type VideoPlayerType = '1' | '2' | '3' | '4';

export default function VideoPlayer({
  ...props
}: VideoPlayerProps) {
  const [type, setType] = useState<VideoPlayerType>('1');

  return (
    <div>
      {/* Switch Type Button Group */}
      <div className="flex justify-center mb-6">
        <div className="flex rounded-full shadow-sm border overflow-hidden mx-auto bg-white/10 border-white/20">
          {typeOptions.map((option, index) => (
            <div key={option.value} className="flex">
              <button
                onClick={() => setType(option.value as VideoPlayerType)}
                className={`px-4 py-2 text-sm font-semibold transition-colors duration-200 text-white ${
                  type === option.value
                    ? 'bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                {option.label}
              </button>
              {index < typeOptions.length - 1 && (
                <div className="w-px bg-white/20"></div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Video Player */}
      {type === '1' && <VideoPlayer1 {...props} />}
      {type === '2' && <VideoPlayer2 {...props} />}
      {type === '3' && <VideoPlayer3 {...props} />}
      {type === '4' && <VideoPlayer4 {...props} />}
    </div>
  );
}
