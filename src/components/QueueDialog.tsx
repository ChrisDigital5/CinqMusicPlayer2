import React from 'react';
import { X, GripVertical } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface QueueDialogProps {
  onClose: () => void;
}

interface QueueItemProps {
  track: {
    id: string;
    title: string;
    artist: string;
    thumbnail: string;
  };
  index: number;
  isActive: boolean;
}

function QueueItem({ track, index, isActive }: QueueItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: `queue-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-4 p-2 rounded-md ${
        isActive ? 'bg-primary/20' : 'hover:bg-background'
      }`}
      {...attributes}
    >
      <button
        className="cursor-grab active:cursor-grabbing p-1 hover:bg-background rounded"
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="w-10 h-10 relative overflow-hidden rounded-md flex-shrink-0">
        <img
          src={track.thumbnail}
          alt={track.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className={`font-medium truncate ${isActive ? 'text-primary' : ''}`}>
          {track.title}
        </h4>
        <p className="text-sm text-textSecondary truncate">{track.artist}</p>
      </div>
    </div>
  );
}

export default function QueueDialog({ onClose }: QueueDialogProps) {
  const { queue, currentTrack, reorderQueue, removeFromQueue, clearQueue } = usePlayerStore();
  const queueItemIds = React.useMemo(() => 
    queue.map((track, index) => `queue-${track.id}-${index}`),
    [queue]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = parseInt(active.id.toString().split('-')[2]);
      const newIndex = parseInt(over.id.toString().split('-')[2]);
      reorderQueue(oldIndex, newIndex);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50">
      <div className="bg-secondary w-full md:w-96 md:max-h-[80vh] rounded-t-lg md:rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-bold">Queue</h2>
          <div className="flex items-center gap-2">
            {queue.length > 0 && (
              <button
                onClick={clearQueue}
                className="text-sm text-textSecondary hover:text-text"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 hover:bg-background rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {queue.length > 0 ? (
            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={queueItemIds}
                strategy={verticalListSortingStrategy}
              >
                {queue.map((track, i) => (
                  <QueueItem
                    key={`queue-${i}`}
                    index={i}
                    track={track}
                    isActive={track.id === currentTrack?.id}
                  />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            <p className="text-center text-textSecondary py-8">
              No tracks in queue
            </p>
          )}
        </div>
      </div>
    </div>
  );
}