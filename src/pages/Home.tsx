import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AlertCircle, RefreshCw } from 'lucide-react';
import TrackItem from '../components/TrackItem';

type Genre = 'DANCEHALL' | 'CHUTNEY' | 'SOCA' | 'DRILL' | 'RAP/HIP-HOP' | 'CALYPSO' | 'GOSPEL';

interface Track {
  id: string;
  title: string;
  artist: string;
  type: 'youtube' | 'local';
  url: string;
  thumbnail: string;
  genre: Genre;
  is_public: boolean;
}

function Home() {
  const [publicTracks, setPublicTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPublicTracks();
  }, []);

  const loadPublicTracks = async () => {
    try {
      setLoading(true);
      setError('');

      if (!isSupabaseConfigured()) {
        throw new Error('Database connection not configured. Please connect to Supabase first.');
      }

      const { data: tracks, error: supabaseError } = await supabase
        .from('tracks')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(16);

      if (supabaseError) throw supabaseError;

      setPublicTracks(tracks || []);
      setError('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load tracks';
      console.error('Error loading public tracks:', message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-5 py-6 sm:px-8 lg:px-10">
      <header className="relative mb-8 overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#11141b] px-6 py-8 sm:px-8 sm:py-10">
        <div className="editorial-grid absolute inset-0 opacity-70" />
        <div className="relative max-w-2xl">
          <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-primary">
            <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_14px_rgba(163,255,18,0.9)]" />
            Listening now · 2027
          </div>
          <h1 className="max-w-xl text-4xl font-black tracking-[-0.055em] sm:text-6xl">
            Sound for every <span className="text-primary">moment.</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-textSecondary sm:text-base">
            Discover new artists and keep the music moving with Cinq.
          </p>
        </div>
      </header>

      <div className="mb-8">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-primary">Trending</p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Popular tracks</h2>
          </div>
          <span className="hidden text-sm text-textSecondary sm:block">{publicTracks.length} tracks</span>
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
              onClick={loadPublicTracks}
              className="ml-auto flex items-center gap-2 text-sm hover:text-red-400 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        ) : publicTracks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {publicTracks.map((track) => (
              <TrackItem key={track.id} track={track} />
            ))}
          </div>
        ) : (
          <div className="bg-secondary p-8 rounded-lg text-center">
            <p className="text-textSecondary">No public tracks available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;