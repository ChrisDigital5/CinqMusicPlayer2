import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Share2, Music2, Facebook, Instagram, Twitter, Youtube, Globe, BadgeCheck, Edit2, Shuffle, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { usePlayerStore } from '../store/playerStore';
import EditArtistProfileDialog from '../components/EditArtistProfileDialog';
import TrackItem from '../components/TrackItem';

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

interface ArtistProfile {
  id: string;
  name: string;
  bio?: string;
  profile_image?: string;
  facebook_url?: string;
  instagram_url?: string;
  twitter_url?: string;
  youtube_url?: string;
  website_url?: string;
  is_verified: boolean;
  user_id: string;
}

function ArtistProfile() {
  const { artist } = useParams();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [profile, setProfile] = useState<ArtistProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);

  const checkFollowStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsFollowing(false);
        return;
      }

      const { data, error } = await supabase
        .from('artist_followers')
        .select('*')
        .eq('user_id', user.id)
        .eq('artist_name', artist)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking follow status:', error);
      }

      setIsFollowing(!!data);
    } catch (err) {
      console.error('Error checking follow status:', err);
    }
  };

  const toggleFollow = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (isFollowing) {
        const { error: deleteError } = await supabase
          .from('artist_followers')
          .delete()
          .eq('user_id', user.id)
          .eq('artist_name', artist);

        if (deleteError) throw deleteError;
      } else {
        const { error: insertError } = await supabase
          .from('artist_followers')
          .insert({
            user_id: user.id,
            artist_name: artist
          });

        if (insertError) throw insertError;
      }

      setIsFollowing(!isFollowing);
    } catch (err) {
      console.error('Error toggling follow:', err);
      // Keep the previous state if there's an error
      setIsFollowing(!isFollowing);
    }
  };
  const [isEditing, setIsEditing] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const { setCurrentTrack, setIsPlaying, setQueue } = usePlayerStore();

  useEffect(() => {
    if (artist) {
      loadArtistData();
      checkEditPermission();
      checkFollowStatus();
    }
  }, [artist]);

  const loadArtistData = async () => {
    if (!artist) return;

    const handleError = (err: unknown) => {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred';
      console.error('Error loading artist data:', message);
      setError(message);
    };

    try {
      setLoading(true);
      setError(null);

      if (!supabase) {
        throw new Error('Database connection not initialized');
      }

      // Load tracks
      const { data: tracksData, error: tracksError } = await supabase
        .from('tracks')
        .select('*')
        .eq('artist', artist)
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (tracksError) {
        throw new Error(tracksError.message || 'Failed to load artist tracks');
      }

      setTracks(tracksData || []);

      // Load artist profile
      const { data: profileData, error: profileError } = await supabase
        .from('artist_profiles')
        .select('*')
        .eq('name', artist)
        .single();

      if (profileError) {
        if (profileError.code !== 'PGRST116') {
          throw new Error(profileError.message || 'Failed to load artist profile');
        }
      }

      setProfile(profileData);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const checkEditPermission = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCanEdit(false);
        return;
      }

      const { data, error } = await supabase
        .from('artist_profiles')
        .select('user_id')
        .eq('name', artist)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw new Error(error.message || 'Failed to check edit permissions');
      }

      if (data) {
        setCanEdit(data.user_id === user.id);
      } else {
        setCanEdit(false);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to check permissions';
      console.error('Error checking edit permission:', message);
      setCanEdit(false);
    }
  };

  const handleShare = async () => {
    if (!navigator.share) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Profile link copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy to clipboard:', err);
      }
      return;
    }

    try {
      await navigator.share({
        title: `${artist} on Cinq Music`,
        text: `Check out ${artist}'s music on Cinq Music`,
        url: window.location.href,
      });
    } catch (error) {
      // Only log errors that aren't user cancellations
      if (error instanceof Error && 
          error.name !== 'AbortError' && 
          error.name !== 'NotAllowedError') {
        console.error('Error sharing:', error);
      }
      // Fallback to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Profile link copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy to clipboard:', err);
      }
    }
  };

  const playAll = (shuffle: boolean = false) => {
    if (tracks.length === 0) return;

    let playList = [...tracks];
    if (shuffle) {
      // Fisher-Yates shuffle algorithm
      for (let i = playList.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [playList[i], playList[j]] = [playList[j], playList[i]];
      }
    }
    
    // Set the entire playlist as the queue and start playing
    setQueue(playList);
    setCurrentTrack(playList[0]);
    setIsPlaying(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row items-center gap-6 mb-6">
          <div className="w-32 h-32 relative overflow-hidden rounded-full bg-secondary mb-4 md:mb-0">
            {profile?.profile_image ? (
              <img
                src={profile.profile_image}
                alt={artist}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=60';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Music2 className="w-16 h-16 text-primary" />
              </div>
            )}
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-2">
              <div className="flex items-center gap-2">
                <h1 className="text-4xl font-bold">{artist}</h1>
                {profile?.is_verified && (
                  <div className="group relative">
                    <BadgeCheck className="w-6 h-6 text-blue-500" />
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-secondary rounded text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                      This artist is verified
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleFollow}
                  className={`px-4 py-2 rounded-full transition-colors ${
                    isFollowing 
                      ? 'bg-primary text-white hover:bg-hover' 
                      : 'border border-primary text-primary hover:bg-primary hover:text-white'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
                {canEdit && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-2 hover:bg-secondary rounded-full transition-colors"
                    title="Edit profile"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
            {profile?.bio && (
              <p className="text-textSecondary mt-2 max-w-2xl">{profile.bio}</p>
            )}
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 mt-4">
              <span className="text-textSecondary">{tracks.length} tracks</span>
              {/* Social Links */}
              <div className="flex items-center gap-3">
                {profile?.facebook_url && (
                  <a
                    href={profile.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-textSecondary hover:text-primary transition-colors"
                  >
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
                {profile?.instagram_url && (
                  <a
                    href={profile.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-textSecondary hover:text-primary transition-colors"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {profile?.twitter_url && (
                  <a
                    href={profile.twitter_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-textSecondary hover:text-primary transition-colors"
                  >
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
                {profile?.youtube_url && (
                  <a
                    href={profile.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-textSecondary hover:text-primary transition-colors"
                  >
                    <Youtube className="w-5 h-5" />
                  </a>
                )}
                {profile?.website_url && (
                  <a
                    href={profile.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-textSecondary hover:text-primary transition-colors"
                  >
                    <Globe className="w-5 h-5" />
                  </a>
                )}
              </div>
              {navigator.share && (
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 text-textSecondary hover:text-primary transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                  Share
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Play Controls */}
        {tracks.length > 0 && (
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => playAll(false)}
              className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-hover text-white rounded-full transition-colors"
            >
              <Play className="w-5 h-5" />
              Play All
            </button>
            <button
              onClick={() => playAll(true)}
              className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-opacity-80 text-white rounded-full transition-colors"
            >
              <Shuffle className="w-5 h-5" />
              Shuffle Play
            </button>
          </div>
        )}
      </div>

      {error ? (
        <div className="bg-red-500/10 text-red-500 p-4 rounded-lg mb-6">
          {error}
        </div>
      ) : null}

      <div className="space-y-4">
        {tracks.map((track) => (
          <TrackItem key={track.id} track={track} />
        ))}

        {tracks.length === 0 && (
          <div className="text-center py-12 text-textSecondary">
            <Music2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No public tracks available from this artist</p>
          </div>
        )}
      </div>

      {isEditing && profile && (
        <EditArtistProfileDialog
          artistName={profile.name}
          onClose={() => setIsEditing(false)}
          onUpdate={loadArtistData}
        />
      )}
    </div>
  );
}

export default ArtistProfile;