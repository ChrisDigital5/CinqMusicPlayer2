import React from 'react';
import { usePlaylistStore } from '../store/playlistStore';
import TrackItem from './TrackItem';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Loader2 } from 'lucide-react';

interface PlaylistViewProps {
  playlistId: string;
}

export default function PlaylistView({ playlistId }: PlaylistViewProps) {
  const { playlistTracks, loadPlaylistTracks, reorderPlaylistTracks, isLoading, error } = usePlaylistStore();

  React.useEffect(() => {
    loadPlaylistTracks(playlistId);
  }, [playlistId, loadPlaylistTracks]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id && playlistId) {
      const oldIndex = parseInt(active.id as string);
      const newIndex = parseInt(over.id as string);
      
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
    <div className="space-y-2">
      <DndContext
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        id={playlistId}
      >
        <SortableContext
          items={playlistTracks.map((_, index) => index.toString())}
          strategy={verticalListSortingStrategy}
        >
          {playlistTracks.map(({ track }, index) => (
            <TrackItem 
              key={`${playlistId}-${track.id}-${index}`}
              track={track}
              showControls={true}
              sortableId={index.toString()}
            />
          ))}
        </SortableContext>
      </DndContext>

      {playlistTracks.length === 0 && (
        <div className="text-center py-8 text-textSecondary">
          No tracks in this playlist yet
        </div>
      )}
    </div>
  );
}