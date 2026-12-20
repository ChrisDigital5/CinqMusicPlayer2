import React, { useState, useEffect } from 'react';
import { Music2, Edit2, Trash2, Settings } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import EditArtistProfileDialog from './EditArtistProfileDialog';

interface ArtistStats {
  artist: string;
  trackCount: number;
  genres: string[];
  totalPlays?: number;
}

function ArtistManagement() {
  const [artists, setArtists] = useState<ArtistStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingArtist, setEditingArtist] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState<string | null>(null);

  useEffect(() => {
    loadArtistStats();
  }, []);

  const loadArtistStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: tracks, error: tracksError } = await supabase
        .from('tracks')
        .select('artist, genre')
        .eq('user_id', user.id);

      if (tracksError) throw tracksError;

      // Aggregate artist statistics
      const artistStats = tracks.reduce((acc: { [key: string]: ArtistStats }, track) => {
        if (!acc[track.artist]) {
          acc[track.artist] = {
            artist: track.artist,
            trackCount: 0,
            genres: []
          };
        }
        
        acc[track.artist].trackCount++;
        if (!acc[track.artist].genres.includes(track.genre)) {
          acc[track.artist].genres.push(track.genre);
        }
        
        return acc;
      }, {});

      // Ensure artist profiles exist for all artists
      await Promise.all(
        Object.keys(artistStats).map(async (artistName) => {
          const { error: profileError } = await supabase
            .from('artist_profiles')
            .upsert({
              id: crypto.randomUUID(),
              name: artistName,
              user_id: user.id
            }, {
              onConflict: 'name'
            });

          if (profileError && profileError.code !== '23505') { // Ignore unique constraint violations
            console.error('Error ensuring artist profile:', profileError);
          }
        })
      );

      setArtists(Object.values(artistStats).sort((a, b) => b.trackCount - a.trackCount));
    } catch (err) {
      console.error('Error loading artist stats:', err);
      setError('Failed to load artist statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateArtist = async (oldName: string, newName: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('tracks')
        .update({ artist: newName.trim() })
        .eq('user_id', user.id)
        .eq('artist', oldName);

      if (error) throw error;

      // Update artist profile name
      await supabase
        .from('artist_profiles')
        .update({ name: newName.trim() })
        .eq('user_id', user.id)
        .eq('name', oldName);

      setEditingArtist(null);
      loadArtistStats();
    } catch (err) {
      console.error('Error updating artist:', err);
      setError('Failed to update artist name');
    }
  };

  const handleDeleteArtist = async (artistName: string) => {
    if (!confirm(`Are you sure you want to delete all tracks by ${artistName}?`)) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('tracks')
        .delete()
        .eq('user_id', user.id)
        .eq('artist', artistName);

      if (error) throw error;

      // Delete artist profile
      await supabase
        .from('artist_profiles')
        .delete()
        .eq('user_id', user.id)
        .eq('name', artistName);

      loadArtistStats();
    } catch (err) {
      console.error('Error deleting artist:', err);
      setError('Failed to delete artist');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="bg-secondary p-6 rounded-lg">
      <h2 className="text-xl font-bold mb-6">Artist Management</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm flex items-center gap-2">
          <span className="shrink-0">⚠️</span>
          <span>{error}</span>
          <button
            onClick={() => loadArtistStats()}
            className="ml-auto text-sm hover:text-red-400 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-4">
        {artists.map((artist) => (
          <div
            key={artist.artist}
            className="flex items-center gap-4 p-4 bg-background rounded-lg hover:bg-opacity-90 transition-colors"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Music2 className="w-6 h-6 text-primary" />
            </div>
            
            <div className="flex-1 min-w-0">
              {editingArtist === artist.artist ? (
                <input
                  type="text"
                  defaultValue={artist.artist}
                  className="w-full px-3 py-1 bg-secondary rounded border border-primary/30 focus:outline-none focus:border-primary"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleUpdateArtist(artist.artist, e.currentTarget.value);
                    } else if (e.key === 'Escape') {
                      setEditingArtist(null);
                    }
                  }}
                  onBlur={(e) => handleUpdateArtist(artist.artist, e.target.value)}
                  autoFocus
                />
              ) : (
                <Link
                  to={`/artist/${encodeURIComponent(artist.artist)}`}
                  className="font-medium hover:text-primary"
                >
                  {artist.artist}
                </Link>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-textSecondary">
                  {artist.trackCount} {artist.trackCount === 1 ? 'track' : 'tracks'}
                </span>
                <span className="text-textSecondary">•</span>
                <div className="flex items-center gap-1">
                  {artist.genres.map((genre) => (
                    <span
                      key={genre}
                      className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded-full"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setEditingProfile(artist.artist)}
                className="p-2 hover:bg-primary/20 rounded-full transition-colors"
                title="Edit profile"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={() => setEditingArtist(artist.artist)}
                className="p-2 hover:bg-primary/20 rounded-full transition-colors"
                title="Edit artist name"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleDeleteArtist(artist.artist)}
                className="p-2 hover:bg-red-500/20 text-red-500 rounded-full transition-colors"
                title="Delete artist"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        {artists.length === 0 && (
          <div className="text-center py-8 text-textSecondary">
            <Music2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No artists found. Start by uploading some tracks!</p>
          </div>
        )}
      </div>

      {editingProfile && (
        <EditArtistProfileDialog
          artistName={editingProfile}
          onClose={() => setEditingProfile(null)}
          onUpdate={loadArtistStats}
        />
      )}
    </div>
  );
}

export default ArtistManagement;