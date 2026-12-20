import React from 'react';
import { Radio, Share2, UserPlus, Info, Trash2, Edit2, Globe, Lock } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';
import LikeButton from './LikeButton';
import AddToPlaylistButton from './AddToPlaylistButton';
import EditTrackDialog from './EditTrackDialog';
import TrackInfoDialog from './TrackInfoDialog';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface TrackMenuProps {
  track: {
    id: string;
    title: string;
    artist: string;
    genre: string;
    type: 'youtube' | 'local';
    is_public?: boolean;
  };
  onClose: () => void;
  onDelete?: () => void;
}

export default function TrackMenu({ track, onClose, onDelete }: TrackMenuProps) {
  const { addToQueue } = usePlayerStore();
  const [canEdit, setCanEdit] = React.useState(false);
  const [isPublic, setIsPublic] = React.useState(track.is_public);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const [showEditDialog, setShowEditDialog] = React.useState(false);
  const [showInfoDialog, setShowInfoDialog] = React.useState(false);

  React.useEffect(() => {
    checkEditPermission();

    // Handle clicks outside the menu
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [track.id]);

  const checkEditPermission = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCanEdit(false);
        return;
      }

      const { data, error } = await supabase
        .from('tracks')
        .select('user_id')
        .eq('id', track.id)
        .single();

      if (error) {
        console.error('Error checking edit permission:', error);
        setCanEdit(false);
        return;
      }

      setCanEdit(data.user_id === user.id);
    } catch (err) {
      console.error('Error checking edit permission:', err);
      setCanEdit(false);
    }
  };

  const togglePublicStatus = async () => {
    try {
      const { error } = await supabase
        .from('tracks')
        .update({ is_public: !isPublic })
        .eq('id', track.id);

      if (error) throw error;
      setIsPublic(!isPublic);
    } catch (err) {
      console.error('Error toggling public status:', err);
    }
  };

  const handleShare = async () => {
    if (!navigator.share || !track.is_public) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy to clipboard:', err);
      }
      return;
    }

    try {
      await navigator.share({
        title: track.title,
        text: `Check out "${track.title}" by ${track.artist} on Cinq Music`,
        url: window.location.href,
      });
    } catch (error) {
      if (error instanceof Error && 
          error.name !== 'AbortError' && 
          error.name !== 'NotAllowedError') {
        console.error('Error sharing:', error);
      }
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy to clipboard:', err);
      }
    }
  };

  return (
    <div 
      ref={menuRef}
      className="absolute right-0 mt-2 w-56 bg-background border border-gray-700 rounded-lg shadow-lg z-50 py-1"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => {
          addToQueue(track);
          onClose();
        }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-primary/10 flex items-center gap-2"
      >
        <Radio className="w-4 h-4" />
        Add to Queue
      </button>

      <div className="px-4 py-2 flex items-center gap-2 hover:bg-primary/10">
        <LikeButton trackId={track.id} className="p-0" />
        <span className="text-sm">Like</span>
      </div>

      <div className="px-4 py-2 flex items-center gap-2 hover:bg-primary/10">
        <AddToPlaylistButton trackId={track.id} className="p-0" />
        <span className="text-sm">Add to Playlist</span>
      </div>

      <div className="border-t border-gray-700 my-1"></div>

      <Link
        to={`/artist/${encodeURIComponent(track.artist)}`}
        onClick={onClose}
        className="w-full px-4 py-2 text-left text-sm hover:bg-primary/10 flex items-center gap-2"
      >
        <UserPlus className="w-4 h-4" />
        Go to Artist
      </Link>

      {track.is_public && (
        <button
          onClick={() => {
            handleShare();
            onClose();
          }}
          className="w-full px-4 py-2 text-left text-sm hover:bg-primary/10 flex items-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          Share
        </button>
      )}

      {canEdit && (
        <>
          <div className="border-t border-gray-700 my-1"></div>
          
          <button
            onClick={() => {
              setShowEditDialog(true);
            }}
            className="w-full px-4 py-2 text-left text-sm hover:bg-primary/10 flex items-center gap-2"
          >
            <Edit2 className="w-4 h-4" />
            Edit Track
          </button>

          <button
            onClick={() => {
              togglePublicStatus();
              onClose();
            }}
            className="w-full px-4 py-2 text-left text-sm hover:bg-primary/10 flex items-center gap-2"
          >
            {isPublic ? (
              <>
                <Lock className="w-4 h-4" />
                Make Private
              </>
            ) : (
              <>
                <Globe className="w-4 h-4" />
                Make Public
              </>
            )}
          </button>

          <button
            onClick={() => {
              onDelete?.();
              onClose();
            }}
            className="w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete Track
          </button>
        </>
      )}

      <div className="border-t border-gray-700 my-1"></div>

      <button
        onClick={() => {
          setShowInfoDialog(true);
        }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-primary/10 flex items-center gap-2"
      >
        <Info className="w-4 h-4" />
        Track Info
      </button>

      {showEditDialog && (
        <EditTrackDialog
          track={track}
          onClose={() => {
            setShowEditDialog(false);
            onClose();
          }}
        />
      )}

      {showInfoDialog && (
        <TrackInfoDialog
          track={track}
          onClose={() => {
            setShowInfoDialog(false);
            onClose();
          }}
        />
      )}
    </div>
  );
}