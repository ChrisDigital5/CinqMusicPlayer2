import React, { useState, useRef, useEffect } from 'react';
import { PlayCircle, MoreVertical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { usePlayerStore } from '../store/playerStore';
import { supabase } from '../lib/supabase';
import TrackMenu from './TrackMenu';
import DeleteConfirmDialog from './DeleteConfirmDialog';

interface TrackItemProps {
  track: {
    id: string;
    title: string;
    artist: string;
    thumbnail: string;
    genre: string;
    type: 'youtube' | 'local';
    url: string;
  };
  showControls?: boolean;
  sortableId?: string;
}

export default function TrackItem({ track, showControls = true, sortableId }: TrackItemProps) {
  const { setCurrentTrack, setIsPlaying } = usePlayerStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: sortableId || track.id,
    disabled: !sortableId
  });

  const style = transform ? {
    transform: CSS.Transform.toString(transform),
    transition
  } : undefined;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePlay = () => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('tracks')
        .delete()
        .eq('id', track.id);

      if (error) throw error;
      window.location.reload(); // Refresh the page to update the track list
    } catch (err) {
      console.error('Error deleting track:', err);
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <div 
      ref={setNodeRef || undefined}
      style={style}
      {...attributes}
      {...listeners}
      className="group flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-[#13161d] p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:bg-[#171b23] hover:shadow-[0_18px_40px_rgba(0,0,0,0.24)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="h-16 w-16 relative overflow-hidden rounded-xl flex-shrink-0">
        <img
          src={track.thumbnail}
          alt={track.title}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=60';
          }}
        />
        <button
          onClick={handlePlay}
          className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <PlayCircle className="w-8 h-8 text-white" />
        </button>
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-medium truncate">{track.title}</h3>
        <Link 
          to={`/artist/${encodeURIComponent(track.artist)}`}
          className="text-sm text-textSecondary hover:text-primary truncate block"
        >
          {track.artist}
        </Link>
        <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full">
          {track.genre}
        </span>
      </div>

      {showControls && (
        <div className="relative z-10" ref={menuRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-2 hover:bg-primary/20 rounded-full transition-colors flex items-center justify-center"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          {showMenu && (
            <TrackMenu
              track={track}
              onClose={() => setShowMenu(false)}
              onDelete={() => setShowDeleteDialog(true)}
            />
          )}
        </div>
      )}
      
      {showDeleteDialog && (
        <DeleteConfirmDialog
          trackTitle={track.title}
          isOpen={showDeleteDialog}
          isDeleting={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteDialog(false)}
        />
      )}
    </div>
  );
}