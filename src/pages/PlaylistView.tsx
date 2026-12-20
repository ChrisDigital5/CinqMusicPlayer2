import React, { useEffect } from 'react';
import { usePlaylistStore } from '../store/playlistStore';
import TrackItem from '../components/TrackItem';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Loader2, Music2 } from 'lucide-react';

interface PlaylistViewProps {
  playlistId: string;
}

export default function PlaylistView({ playlistId }: PlaylistViewProps) {
  const { 
    playlists,
    playlistTracks, 
    loadPlaylistTracks, 
    loadPlaylists,
    reorderPlaylistTracks, 
    isLoading, 
    error 
  } = usePlaylistStore();

  useEffect(() => {
    loadPlaylists();
    loadPlaylistTracks(playlistId);
  }, [playlistId, loadPlaylistTracks, loadPlaylists]);

  const playlist = playlists.find(p => p.id === playlistId);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = playlistTracks.findIndex(track => track.id === active.id);
      const newIndex = playlistTracks.findIndex(track => track.id === over.id);
      
      reorderPlaylistTracks(playlistId, oldIndex, newIndex);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-500/10 text-red-500 p-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-6 mb-8">
        <div className="w-48 h-48 bg-secondary rounded-lg flex items-center justify-center">
          <Music2 className="w-24 h-24 text-primary opacity-50" />
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-2">{playlist?.name || 'Playlist'}</h1>
          <p className="text-textSecondary">
            {playlistTracks.length} {playlistTracks.length === 1 ? 'track' : 'tracks'}
          </p>
          {playlist?.description && (
            <p className="text-textSecondary mt-2">{playlist.description}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={playlistTracks.map(track => track.id)}
            strategy={verticalListSortingStrategy}
          >
            {playlistTracks.map(({ track }) => (
              <TrackItem key={track.id} track={track} />
            ))}
          </SortableContext>
        </DndContext>

        {playlistTracks.length === 0 && (
          <div className="text-center py-8 text-textSecondary">
            <Music2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No tracks in this playlist yet</p>
            <p className="text-sm">Add tracks by clicking the "+" button on any track</p>
          </div>
        )}
      </div>
    </div>
  );
}