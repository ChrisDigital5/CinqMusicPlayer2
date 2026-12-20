import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, List } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';
import YouTube from 'react-youtube';
import LikeButton from './LikeButton';
import AddToPlaylistButton from './AddToPlaylistButton';
import QueueDialog from './QueueDialog';
import { useCallback } from 'react';

interface YouTubePlayer {
  destroy: () => void;
  pauseVideo: () => void;
  playVideo: () => void;
  setLoop: (loop: boolean) => void;
  setPlaybackQuality: (quality: 'small') => void;
}

function Player() {
  const [showQueue, setShowQueue] = useState(false);
  const isBuffering = false;
  const [isYoutubeReady, setIsYoutubeReady] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);
  const youtubeRef = useRef<YouTubePlayer | null>(null);
  const { 
    currentTrack, 
    isPlaying, 
    volume, 
    isLooping, 
    queue,
    setIsPlaying, 
    setVolume, 
    setIsLooping,
    playNext,
    playPrevious
  } = usePlayerStore();

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.loop = isLooping;
    }
  }, [volume, isLooping]);

  const togglePlay = useCallback(() => {
    try {
      if (currentTrack?.type === 'youtube' && youtubeRef.current && isYoutubeReady) {
        if (isPlaying) {
          youtubeRef.current.pauseVideo();
        } else {
          youtubeRef.current.playVideo();
        }
      }
      setIsPlaying(!isPlaying);
    } catch (error) {
      console.error('Error toggling play state:', error);
      setIsPlaying(false);
    }
  }, [currentTrack, isPlaying, isYoutubeReady, setIsPlaying]);

  const lastTouchRef = useRef(0);

  useEffect(() => {
    if (currentTrack?.type === 'local' && audioRef.current && isPlaying) {
      try {
        if (isPlaying) {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise.catch(error => {
              console.error('Error playing audio:', error);
              setIsPlaying(false);
            });
          }
        } else {
          audioRef.current.pause();
        }
      } catch (error) {
        console.error('Error controlling audio playback:', error);
        setIsPlaying(false);
      }
    }
  }, [isPlaying, currentTrack, setIsPlaying]);

  // Optimize mobile performance by hiding controls when scrolling
  useEffect(() => {
    let timeoutId: number;
    const handleScroll = () => {
      if (window.innerWidth < 768) {
        setShowControls(false);
        clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => setShowControls(true), 1000);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timeoutId);
    };
  }, []);

  // Handle double tap to play/pause
  const handleTouchStart = useCallback(() => {
    const now = Date.now();
    if (now - lastTouchRef.current < 300) {
      togglePlay();
    }
    lastTouchRef.current = now;
  }, [togglePlay]);

  // Cleanup function to prevent memory leaks
  useEffect(() => {
    return () => {
      if (youtubeRef.current) {
        youtubeRef.current.destroy();
      }
    };
  }, []);

  // Handle visibility change to pause when tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isPlaying) {
        setIsPlaying(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPlaying, setIsPlaying]);

  const handleYoutubeReady = (event: { target: YouTubePlayer }) => {
    try {
      setIsYoutubeReady(true);
      youtubeRef.current = event.target;
      if (isPlaying) {
        event.target.playVideo();
      }
      event.target.setLoop(isLooping);
    } catch (error) {
      console.error('Error initializing YouTube player:', error);
      setIsYoutubeReady(false);
      setIsPlaying(false);
    }
  };

  const handleYoutubeStateChange = (event: { data: number; target: YouTubePlayer }) => {
    try {
      if (event.data === YouTube.PlayerState.ENDED) {
        if (isLooping) {
          event.target.playVideo();
        } else {
          playNext();
        }
      }
    } catch (error) {
      console.error('Error handling YouTube state change:', error);
    }
  };

  const handleYoutubeError = (event: { data: number }) => {
    console.error('YouTube player error:', event.data);
    setIsPlaying(false);
  };

  const renderPlayer = () => {
    if (!currentTrack || !isPlaying) return null;

    if (currentTrack.type === 'youtube') {
      return (
        <div className="hidden">
          <YouTube
            iframeClassName="youtube-player"
            videoId={currentTrack.url}
            opts={{
              playerVars: {
                autoplay: isPlaying ? 1 : 0,
                controls: 0,
                loop: isLooping ? 1 : 0,
                playsinline: 1,
                rel: 0,
                modestbranding: 1,
                origin: window.location.origin
              },
              width: '100%',
              height: '100%'
            }}
            onReady={handleYoutubeReady}
            onStateChange={handleYoutubeStateChange}
            onError={handleYoutubeError}
            onPlaybackQualityChange={(event) => {
              // Force lower quality on mobile for better performance
              if (window.innerWidth < 768) {
                event.target.setPlaybackQuality('small');
              }
            }}
          />
        </div>
      );
    }

    if (currentTrack.type === 'local') {
      return (
        <audio
          ref={audioRef}
          src={currentTrack.url}
          className="hidden"
          loop={isLooping}
          preload="none"
          onEnded={() => !isLooping && playNext()}
          onError={(e) => {
            console.error('Audio playback error:', e);
            setIsPlaying(false);
          }}
          onStalled={() => {
            console.log('Audio stalled, attempting to resume...');
            if (audioRef.current) {
              audioRef.current.load();
              audioRef.current.play().catch(console.error);
            }
          }}
        />
      );
    }

    return null;
  };

  // If there's no current track, don't render the player
  if (!currentTrack) return null;

  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 h-20 border-t border-white/[0.07] bg-[#0d1016]/95 p-3 z-50 shadow-[0_-18px_50px_rgba(0,0,0,0.28)] backdrop-blur-xl transform transition-transform duration-300 ${
        showControls ? 'translate-y-0' : 'translate-y-full md:translate-y-0'
      }`}
      onTouchStart={handleTouchStart}
    >
      <div className="max-w-screen-xl mx-auto">
        <div className="flex items-center justify-between gap-2 md:gap-4">
          {/* Track Info */}
          <div className="flex items-center gap-1 md:gap-2 flex-1 min-w-0">
            <div className="w-14 h-14 relative overflow-hidden rounded-md flex-shrink-0">
              <img
                src={currentTrack?.thumbnail}
                alt={currentTrack?.title}
                className="absolute inset-0 w-full h-full object-cover"
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=60';
                }}
              />
            </div>
            <div className="min-w-0 flex-1 mr-2">
              <h4 className="font-medium truncate">{currentTrack?.title}</h4>
              <Link 
                to={`/artist/${encodeURIComponent(currentTrack?.artist || '')}`}
                className="text-sm text-textSecondary hover:text-primary truncate block"
              >
                {currentTrack?.artist}
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <LikeButton trackId={currentTrack?.id || ''} />
              <AddToPlaylistButton trackId={currentTrack?.id || ''} className="hidden md:block" />
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-2 md:gap-6">
            <button 
              className="hover:text-primary transition-colors"
              onClick={playPrevious}
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              className={`p-2 rounded-full bg-primary hover:bg-hover transition-all ${
                isBuffering ? 'opacity-50' : ''
              } active:scale-95`}
              onClick={togglePlay}
              disabled={isBuffering}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6" />
              )}
            </button>
            <button 
              className="hover:text-primary transition-colors"
              onClick={playNext}
            >
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              className={`hover:text-primary transition-colors ${isLooping ? 'text-primary' : ''}`}
              onClick={() => setIsLooping(!isLooping)}
            >
              <Repeat className="w-5 h-5" />
            </button>
            <button
              className={`hover:text-primary transition-colors relative ${showQueue ? 'text-primary' : ''}`}
              onClick={() => setShowQueue(!showQueue)}
            >
              <List className="w-5 h-5" />
              {queue.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {queue.length}
                </span>
              )}
            </button>
          </div>
        </div>

          {/* Volume */}
          <div className="hidden md:flex items-center gap-2">
            <Volume2 className="w-5 h-5 hidden md:block" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-24 hidden md:block"
            />
          </div>
      </div>
      {renderPlayer()}
      {showQueue && <QueueDialog onClose={() => setShowQueue(false)} />}
    </div>
  );
}

export default Player;