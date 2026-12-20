import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertCircle, RefreshCw, Shuffle, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { usePlayerStore } from '../store/playerStore';
import TrackItem from '../components/TrackItem';

const GENRE_GRADIENTS = {
  'DANCEHALL': 'from-purple-500 to-pink-500',
  'CHUTNEY': 'from-yellow-500 to-red-500',
  'GOSPEL': 'from-indigo-500 to-purple-500',
  'SOCA': 'from-blue-500 to-teal-500',
  'RAP/HIP-HOP': 'from-red-500 to-orange-500',
  'CALYPSO': 'from-green-500 to-emerald-500'
};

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

function GenrePage() {
  const { genre } = useParams();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { setCurrentTrack, setIsPlaying, setQueue } = usePlayerStore();

  useEffect(() => {
    loadGenreTracks();
  }, [genre]);

  const loadGenreTracks = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: supabaseError } = await supabase
        .from('tracks')
        .select('*')
        .eq('genre', genre)
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (supabaseError) throw supabaseError;
      setTracks(data || []);
    } catch (err) {
      console.error('Error loading genre tracks:', err);
      setError(err instanceof Error ? err.message : 'Failed to load tracks');
    } finally {
      setLoading(false);
    }
  };

  const playAll = (shuffle: boolean = false) => {
    if (tracks.length === 0) return;

    let playList = [...tracks];
    if (shuffle) {
      for (let i = playList.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [playList[i], playList[j]] = [playList[j], playList[i]];
      }
    }
    
    setQueue(playList);
    setCurrentTrack(playList[0]);
    setIsPlaying(true);
  };

  const gradient = GENRE_GRADIENTS[genre as keyof typeof GENRE_GRADIENTS] || 'from-primary to-hover';

  return (
    <div className="p-8">
      <div className={`bg-gradient-to-r ${gradient} p-8 rounded-lg mb-8`}>
        <h1 className="text-4xl font-bold text-white mb-4">{genre}</h1>
        <div className="flex gap-4">
          {tracks.length > 0 && (
            <>
              <button
                onClick={() => playAll(false)}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
              >
                <Play className="w-5 h-5" />
                Play All
              </button>
              <button
                onClick={() => playAll(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
              >
                <Shuffle className="w-5 h-5" />
                Shuffle Play
              </button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 text-red-500 p-4 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
          <button
            onClick={loadGenreTracks}
            className="ml-auto flex items-center gap-2 text-sm hover:text-red-400 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      ) : tracks.length > 0 ? (
        <div className="space-y-4">
          {tracks.map((track) => (
            <TrackItem key={track.id} track={track} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-textSecondary">
          <p>No tracks available in this genre yet.</p>
        </div>
      )}
    </div>
  );
}

export default GenrePage;