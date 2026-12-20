import React, { useState, useRef, useEffect } from 'react';
import { ListPlus, Plus, Check, Loader2 } from 'lucide-react';
import { usePlaylistStore } from '../store/playlistStore';

import { supabase } from '../lib/supabase';

interface AddToPlaylistButtonProps {
  trackId: string;
  className?: string;
}

export default function AddToPlaylistButton({ trackId, className = '' }: AddToPlaylistButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { playlists, loadPlaylists, addTrackToPlaylist, createPlaylist, isLoading } = usePlaylistStore();

  useEffect(() => {
    const initPlaylists = async () => {
      try {
        await loadPlaylists();
      } catch (error) {
        console.error('Failed to load playlists:', error);
      }
    };

    initPlaylists();
  }, [loadPlaylists]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddToPlaylist = async (playlistId: string, playlistName: string) => {
    try {
      // Check if track is already in playlist
      const { data: existingTrack } = await supabase
        .from('playlist_tracks')
        .select('id')
        .eq('playlist_id', playlistId)
        .eq('track_id', trackId)
        .maybeSingle();

      if (existingTrack) {
        throw new Error('Track is already in this playlist');
      }

      await addTrackToPlaylist(playlistId, trackId);
      setShowSuccess(playlistName);
      setTimeout(() => {
        setShowSuccess(null);
        setIsOpen(false);
      }, 2000);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add track to playlist';
      console.error(message);
      alert(message);
    }
  };

  const handleCreateNewPlaylist = async () => {
    try {
      const newPlaylistId = await createPlaylist('New Playlist');
      await addTrackToPlaylist(newPlaylistId, trackId);
      await loadPlaylists();
      setShowSuccess('New Playlist');
      setTimeout(() => {
        setShowSuccess(null);
        setIsOpen(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to create playlist:', error);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`p-2 rounded-full hover:bg-primary/20 transition-colors ${className}`}
        disabled={isLoading}
      >
        <ListPlus className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-secondary rounded-lg shadow-lg z-50 py-1">
          <div className="px-4 py-2 text-sm font-medium border-b border-gray-700">
            Add to Playlist
          </div>
          
          <button
            onClick={handleCreateNewPlaylist}
            className="w-full px-4 py-2 text-left text-sm hover:bg-background flex items-center gap-2 transition-colors"
            disabled={isLoading}
          >
            <Plus className="w-4 h-4" />
            Create New Playlist
          </button>

          <div className="max-h-60 overflow-y-auto">
            {playlists.map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => handleAddToPlaylist(playlist.id, playlist.name)}
                className="w-full px-4 py-2 text-left text-sm hover:bg-background flex items-center justify-between transition-colors"
                disabled={isLoading}
              >
                <span>{playlist.name}</span>
                {showSuccess === playlist.name ? (
                  <Check className="w-4 h-4 text-primary" />
                ) : isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}