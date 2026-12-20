import React, { useEffect, useState } from 'react';
import { Heart, Loader2, RefreshCw, Play, Shuffle } from 'lucide-react';
import { usePlaylistStore } from '../store/playlistStore';
import { usePlayerStore } from '../store/playerStore';
import TrackItem from '../components/TrackItem';
import { retryOperation } from '../lib/supabase';

export default function LikedSongsView() {
  const { loadLikedTracks, isLoading: isLoadingLikes, error: likesError, likedTracks } = usePlaylistStore();
  const { 
    library, 
    loadLibrary, 
    isLoading: isLoadingLibrary, 
    error: libraryError, 
    isInitialized, 
    setQueue, 
    setCurrentTrack, 
    setIsPlaying 
  } = usePlayerStore();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    const initializeView = async () => {
      try {
        if (mounted) {
          setIsLoading(true);
          setError(null);
        }

        const loadPromises = [retryOperation(loadLikedTracks)];
        if (!isInitialized) {
          loadPromises.push(retryOperation(loadLibrary));
        }
        
        await Promise.all(loadPromises);

        if (mounted) {
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Error initializing liked songs view:', err);
        if (mounted) {
          const message = err instanceof Error ? err.message : 'Failed to load liked songs';
          setError(message);
          setIsLoading(false);
        }
      }
    };

    initializeView();

    return () => {
      mounted = false;
    };
  }, [loadLikedTracks, loadLibrary, isInitialized, retryCount]);

  // Filter library tracks to show only liked ones
  const likedSongs = React.useMemo(() => 
    library.filter(track => likedTracks.has(track.id)),
    [library, likedTracks]
  );

  // Combine errors
  const displayError = error || likesError || libraryError;

  const playAll = (shuffle: boolean = false) => {
    if (likedSongs.length === 0) return;

    let playlist = [...likedSongs];
    if (shuffle) {
      for (let i = playlist.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [playlist[i], playlist[j]] = [playlist[j], playlist[i]];
      }
    }
    setQueue(playlist);
    setCurrentTrack(playlist[0]);
    setIsPlaying(true);
  };

  const handleRetry = async () => {
    try {
      setIsLoading(true);
      setError(null);

      await Promise.all([
        retryOperation(loadLibrary),
        retryOperation(loadLikedTracks)
      ]);
      setRetryCount(prev => prev + 1);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reload liked songs';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || isLoadingLikes || (isLoadingLibrary && !isInitialized)) {
    return (
      <div className="flex flex-col items-center justify-center p-8 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-textSecondary">Loading your liked songs...</p>
      </div>
    );
  }

  if (displayError) {
    return (
      <div className="p-8">
        <div className="bg-red-500/10 text-red-500 p-4 rounded-lg flex items-center gap-3">
          <span className="shrink-0">⚠️</span>
          <span>{displayError}</span>
          <button
            onClick={handleRetry}
            className="ml-auto flex items-center gap-2 text-sm hover:text-red-400 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-6 mb-8">
        <div className="w-48 h-48 bg-gradient-to-br from-primary to-primary/50 rounded-lg flex items-center justify-center">
          <Heart className="w-24 h-24 text-white" />
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-2">Liked Songs</h1>
          <p className="text-textSecondary">
            {likedSongs.length} {likedSongs.length === 1 ? 'track' : 'tracks'}
          </p>
          {likedSongs.length > 0 && (
            <div className="flex gap-4 mt-4">
              <button
                onClick={() => playAll(false)}
                className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-hover text-white rounded-full transition-colors"
              >
                <Play className="w-5 h-5" />
                Play All
              </button>
              <button
                onClick={() => playAll(true)}
                className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-opacity-80 text-white rounded-full transition-colors"
              >
                <Shuffle className="w-5 h-5" />
                Shuffle Play
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {likedSongs.map(track => (
          <TrackItem key={track.id} track={track} />
        ))}

        {likedSongs.length === 0 && !isLoading && (
          <div className="text-center py-8 text-textSecondary">
            <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No liked songs yet</p>
            <p className="text-sm">Click the heart icon on any track to add it to your Liked Songs</p>
          </div>
        )}
      </div>
    </div>
  );
}