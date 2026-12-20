import React, { useState, useEffect } from 'react';
import { PlusCircle, Heart, Music2, MoreVertical, Loader2, RefreshCw } from 'lucide-react';
import { usePlaylistStore } from '../store/playlistStore';
import CreatePlaylistDialog from '../components/CreatePlaylistDialog';
import LikedSongsView from './LikedSongsView';
import PlaylistView from './PlaylistView';
import { retryOperation } from '../lib/supabase';

export default function Library() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedView, setSelectedView] = useState<'liked' | 'playlist' | null>(null);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const { playlists, loadPlaylists, isLoading, error } = usePlaylistStore();

  useEffect(() => {
    const initializeLibrary = async () => {
      try {
        await retryOperation(loadPlaylists);
      } catch (err) {
        console.error('Failed to load playlists:', err);
      }
    };

    initializeLibrary();
  }, [loadPlaylists]);

  const handlePlaylistClick = (playlistId: string) => {
    if (playlistId === 'liked-songs') {
      setSelectedView('liked');
      return;
    }
    
    setSelectedView('playlist');
    setSelectedPlaylistId(playlistId);
  };

  if (selectedView === 'liked') {
    return (
      <div className="p-8">
        <button
          onClick={() => setSelectedView(null)}
          className="mb-6 text-textSecondary hover:text-text transition-colors"
        >
          ← Back to Library
        </button>
        <LikedSongsView />
      </div>
    );
  }

  if (selectedView === 'playlist' && selectedPlaylistId) {
    return (
      <div className="p-8">
        <button
          onClick={() => {
            setSelectedView(null);
            setSelectedPlaylistId(null);
          }}
          className="mb-6 text-textSecondary hover:text-text transition-colors"
        >
          ← Back to Library
        </button>
        <PlaylistView playlistId={selectedPlaylistId} />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Your Library</h1>
        <button
          onClick={() => setShowCreateDialog(true)}
          className="flex items-center gap-2 bg-primary hover:bg-hover text-white px-4 py-2 rounded-full transition-colors"
        >
          <PlusCircle className="w-5 h-5" />
          Create Playlist
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
          <span className="text-red-500">{error}</span>
          <button
            onClick={() => loadPlaylists()}
            className="ml-auto flex items-center gap-2 text-sm text-red-500 hover:text-red-400 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* Liked Songs */}
        <div
          onClick={() => handlePlaylistClick('liked-songs')}
          className="bg-gradient-to-br from-primary to-primary/50 p-4 rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
        >
          <div className="aspect-square w-full relative overflow-hidden rounded-md mb-4 flex items-center justify-center bg-black/20">
            <Heart className="w-16 h-16 text-white" />
          </div>
          <h3 className="font-semibold text-white">Liked Songs</h3>
          <p className="text-white/80">Your favorite tracks</p>
        </div>

        {/* User Playlists */}
        {playlists.map((playlist) => (
          <div
            key={playlist.id}
            onClick={() => handlePlaylistClick(playlist.id)}
            className="bg-secondary p-4 rounded-lg hover:bg-opacity-80 transition-colors cursor-pointer group"
          >
            <div className="aspect-square w-full relative overflow-hidden rounded-md mb-4 bg-background flex items-center justify-center">
              <Music2 className="w-16 h-16 text-primary opacity-50" />
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  // Add playlist menu functionality here
                }}
                className="absolute top-2 right-2 p-2 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-semibold">{playlist.name}</h3>
            <p className="text-textSecondary">
              {/* Access the track_count value safely */}
              {typeof playlist.track_count === 'object' && playlist.track_count !== null
                ? (playlist.track_count as any).count || 0
                : playlist.track_count || 0} tracks
            </p>
          </div>
        ))}

        {/* Create Playlist Card */}
        <div
          onClick={() => setShowCreateDialog(true)}
          className="bg-secondary p-4 rounded-lg hover:bg-opacity-80 transition-colors cursor-pointer flex items-center justify-center aspect-square border-2 border-dashed border-textSecondary"
        >
          <div className="text-center">
            <PlusCircle className="w-12 h-12 mx-auto mb-4 text-textSecondary" />
            <p className="text-textSecondary">Create new playlist</p>
          </div>
        </div>
      </div>

      {showCreateDialog && (
        <CreatePlaylistDialog onClose={() => setShowCreateDialog(false)} />
      )}
    </div>
  );
}