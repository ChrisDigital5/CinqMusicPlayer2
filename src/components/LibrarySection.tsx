import React, { useState, useEffect } from 'react';
import { PlayCircle, Globe, Lock, Pencil, Trash2, AlertCircle, Upload, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePlayerStore } from '../store/playerStore';
import EditTrackDialog from './EditTrackDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import LikeButton from './LikeButton';
import AddToPlaylistButton from './AddToPlaylistButton';

interface Track {
  id: string;
  title: string;
  artist: string;
  type: 'youtube' | 'local';
  url: string;
  thumbnail: string;
  genre: string;
  is_public: boolean;
}

function LibrarySection() {
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const [deleteTrack, setDeleteTrack] = useState<Track | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { library, removeTrack, setCurrentTrack, setIsPlaying, loadLibrary } = usePlayerStore();

  useEffect(() => {
    const initializeLibrary = async () => {
      try {
        setIsLoading(true);
        setError(null);
        await loadLibrary();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load library');
      } finally {
        setIsLoading(false);
      }
    };

    initializeLibrary();
  }, [loadLibrary]);

  const handleDeleteTrack = async () => {
    if (!deleteTrack) return;

    try {
      setIsDeleting(true);
      setError(null);
      await removeTrack(deleteTrack.id);
      setDeleteTrack(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete track');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRetry = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await loadLibrary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load library');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-secondary p-4 md:p-6 rounded-lg mb-8">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-secondary p-4 md:p-6 rounded-lg mb-8">
      <h2 className="text-lg md:text-xl font-bold mb-4 md:mb-6">Your Library</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-red-500 text-sm">{error}</p>
          <button
            onClick={handleRetry}
            className="ml-auto text-sm text-red-500 hover:text-red-400 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-4">
        {library.map((track) => (
          <div key={track.id} className="flex items-center gap-4 hover:bg-background p-2 rounded-md transition-colors">
            <div className="w-12 h-12 relative overflow-hidden rounded-md flex-shrink-0">
              <img
                src={track.thumbnail}
                alt={track.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium truncate">{track.title}</h4>
              <Link
                to={`/artist/${encodeURIComponent(track.artist)}`}
                className="text-sm text-textSecondary hover:text-primary truncate block"
              >
                {track.artist}
              </Link>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded-full">
                  {track.genre}
                </span>
                {track.is_public ? (
                  <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-500 rounded-full flex items-center gap-1">
                    <Globe className="w-3 h-3" />
                    Public
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 bg-gray-500/20 text-gray-400 rounded-full flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Private
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4 shrink-0">
              <LikeButton trackId={track.id} />
              <AddToPlaylistButton trackId={track.id} />
              <button
                onClick={() => setEditingTrack(track)}
                className="p-2 hover:bg-primary rounded-full transition-colors group"
              >
                <Pencil className="w-6 h-6 group-hover:text-white" />
              </button>
              <button
                onClick={() => {
                  setCurrentTrack(track);
                  setIsPlaying(true);
                }}
                className="p-2 hover:bg-primary rounded-full transition-colors group"
              >
                <PlayCircle className="w-6 h-6 group-hover:text-white" />
              </button>
              <button
                onClick={() => setDeleteTrack(track)}
                className="p-2 hover:bg-red-500 rounded-full transition-colors group"
              >
                <Trash2 className="w-6 h-6 group-hover:text-white" />
              </button>
            </div>
          </div>
        ))}
        {library.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Your Library is Empty</h3>
                <p className="text-textSecondary mb-6">
                  Start building your music collection by uploading tracks or adding from YouTube
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-background p-4 rounded-lg">
                  <Upload className="w-6 h-6 text-primary mb-2" />
                  <h4 className="font-medium mb-1">Upload Local Files</h4>
                  <p className="text-sm text-textSecondary mb-4">
                    Upload your own MP3, WAV, or OGG files
                  </p>
                  <Link
                    to="/dashboard"
                    className="text-primary hover:text-hover text-sm font-medium"
                  >
                    Go to Upload →
                  </Link>
                </div>

                <div className="bg-background p-4 rounded-lg">
                  <LinkIcon className="w-6 h-6 text-primary mb-2" />
                  <h4 className="font-medium mb-1">Add from YouTube</h4>
                  <p className="text-sm text-textSecondary mb-4">
                    Import your favorite tracks from YouTube
                  </p>
                  <Link
                    to="/dashboard"
                    className="text-primary hover:text-hover text-sm font-medium"
                  >
                    Go to Upload →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dialogs */}
      {editingTrack && (
        <EditTrackDialog
          track={editingTrack}
          onClose={() => setEditingTrack(null)}
        />
      )}

      {deleteTrack && (
        <DeleteConfirmDialog
          trackTitle={deleteTrack.title}
          isOpen={!!deleteTrack}
          isDeleting={isDeleting}
          onConfirm={handleDeleteTrack}
          onCancel={() => setDeleteTrack(null)}
        />
      )}
    </div>
  );
}

export default LibrarySection;