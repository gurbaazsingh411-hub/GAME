import { useState, useEffect, useRef } from 'react';
import { useGameStore } from '@/stores/gameStore';

interface VideoIntroProps {
  onVideoEnd: () => void;
}

export function VideoIntro({ onVideoEnd }: VideoIntroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const { isPlaying } = useGameStore();

  useEffect(() => {
    if (!isPlaying && isVisible) {
      // Play the video when component mounts
      const video = videoRef.current;
      if (video) {
        const playPromise = video.play();
        
        // Handle autoplay restrictions
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              // Video playback started successfully
            })
            .catch(error => {
              console.log('Autoplay prevented:', error);
              // If autoplay is blocked, allow user to click to play
              video.controls = true;
            });
        }
      }
    }
  }, [isPlaying, isVisible]);

  const handleVideoEnd = () => {
    setIsVisible(false);
    onVideoEnd();
  };

  const handleSkip = () => {
    setIsVisible(false);
    onVideoEnd();
  };

  // Don't render if the game is already playing
  if (isPlaying || !isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <div className="relative w-full h-full flex items-center justify-center">
        <video
          ref={videoRef}
          src="/manga8.mp4"
          autoPlay
          playsInline
          muted={false} // We want sound for the intro
          loop={false}
          onEnded={handleVideoEnd}
          className="w-full h-full object-contain"
        />
        

      </div>
    </div>
  );
}