import React from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { usePlaylistStore } from '../store/playlistStore';

interface LikeButtonProps {
  trackId: string;
  className?: string;
}

export default function LikeButton({ trackId, className = '' }: LikeButtonProps) {
  const { likedTracks, toggleLikeTrack, isLoading } = usePlaylistStore();
  const [isLocalLoading, setIsLocalLoading] = React.useState(false);
  const isLiked = likedTracks.has(trackId);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLocalLoading || isLoading) return;
    let prevState = isLiked;

    try {
      setIsLocalLoading(true);
      await toggleLikeTrack(trackId);
    } catch (error) {
      console.error('Failed to toggle like:', error);
      // Revert UI state on error
      setIsLiked(prevState);
    } finally {
      setIsLocalLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`p-2 rounded-full transition-all ${
        isLiked 
          ? 'text-primary hover:bg-primary/20' 
          : 'text-textSecondary hover:text-primary hover:bg-primary/20'
      } ${className}`}
      disabled={isLocalLoading || isLoading}
    >
      {isLocalLoading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
      )}
    </button>
  );
}