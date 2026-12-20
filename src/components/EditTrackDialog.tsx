import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';

type Genre = 'DANCEHALL' | 'CHUTNEY' | 'SOCA' | 'RAP/HIP-HOP' | 'CALYPSO' | 'GOSPEL';
const GENRES: Genre[] = ['DANCEHALL', 'CHUTNEY', 'SOCA', 'RAP/HIP-HOP', 'CALYPSO', 'GOSPEL'];

interface EditTrackDialogProps {
  track: {
    id: string;
    title: string;
    artist: string;
    genre: Genre;
    is_public: boolean;
    type: 'youtube' | 'local';
    url: string;
    thumbnail: string;
  };
  onClose: () => void;
}

function EditTrackDialog({ track, onClose }: EditTrackDialogProps) {
  const [title, setTitle] = useState(track.title);
  const [artist, setArtist] = useState(track.artist);
  const [genre, setGenre] = useState<Genre>(track.genre);
  const [isPublic, setIsPublic] = useState(track.is_public);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { updateTrack } = usePlayerStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await updateTrack(track.id, {
        title,
        artist,
        genre,
        is_public: isPublic,
        type: track.type,
        url: track.url,
        thumbnail: track.thumbnail,
      });
      onClose();
    } catch (error) {
      console.error('Error updating track:', error);
      setError(error instanceof Error ? error.message : 'Failed to update track. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-secondary p-6 rounded-lg w-full max-w-md relative">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 p-2 hover:bg-background rounded-full transition-colors"
          disabled={isLoading}
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold mb-6">Edit Track</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm flex items-start gap-2">
            <span className="shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-1">
              Title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="artist" className="block text-sm font-medium mb-1">
              Artist
            </label>
            <input
              type="text"
              id="artist"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="genre" className="block text-sm font-medium mb-1">
              Genre
            </label>
            <select
              id="genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value as Genre)}
              className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
              disabled={isLoading}
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isPublic"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded bg-background border-gray-600 text-primary focus:ring-primary"
              disabled={isLoading}
            />
            <label htmlFor="isPublic">Make track public</label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md hover:bg-background transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary hover:bg-hover text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTrackDialog;