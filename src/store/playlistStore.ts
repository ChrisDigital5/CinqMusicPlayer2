import { create } from 'zustand';
import { supabase, formatError, retryOperation } from '../lib/supabase';

interface Playlist {
  id: string;
  name: string;
  description?: string;
  is_public: boolean;
  track_count?: number | { count: number };
}

interface PlaylistTrack {
  id: string;
  track: {
    id: string;
    title: string;
    artist: string;
    type: 'youtube' | 'local';
    url: string;
    thumbnail: string;
    genre: string;
  };
}

interface PlaylistStore {
  playlists: Playlist[];
  playlistTracks: PlaylistTrack[];
  likedTracks: Set<string>;
  isLoading: boolean;
  error: string | null;
  loadPlaylists: () => Promise<void>;
  loadPlaylistTracks: (playlistId: string) => Promise<void>;
  createPlaylist: (name: string, description?: string) => Promise<string>;
  addTrackToPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  reorderPlaylistTracks: (playlistId: string, oldIndex: number, newIndex: number) => Promise<void>;
  loadLikedTracks: () => Promise<void>;
  toggleLikeTrack: (trackId: string) => Promise<void>;
}

export const usePlaylistStore = create<PlaylistStore>((set, get) => ({
  playlists: [],
  playlistTracks: [],
  likedTracks: new Set(),
  isLoading: false,
  error: null,

  loadPlaylists: async () => {
    try {
      set({ isLoading: true, error: null });

      if (!supabase) {
        throw new Error('Database connection not initialized');
      }
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ playlists: [], error: null });
        return;
      }

      const result = await retryOperation(async () => {
        const { data, error } = await supabase
          .from('playlists')
          .select(`
            *,
            track_count:playlist_tracks(count)
          `)
          .eq('user_id', user.id);
        
        if (error) {
          throw new Error(error.message || 'Failed to load playlists');
        }
        if (!data) {
          throw new Error('No data returned from database');
        }
        return data;
      });

      set({ playlists: result, error: null });
    } catch (err) {
      const errorMessage = formatError(err);
      console.error('Failed to load playlists:', errorMessage);
      set({ error: errorMessage || 'Failed to load playlists' });
    } finally {
      set({ isLoading: false });
    }
  },

  loadPlaylistTracks: async (playlistId) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase
        .from('playlist_tracks')
        .select(`
          id,
          track_id,
          position,
          tracks (
            id,
            title,
            artist,
            type,
            url,
            thumbnail,
            genre
          )
        `)
        .eq('playlist_id', playlistId)
        .order('position');

      if (error) throw error;

      // Transform the data to match the expected format
      const transformedTracks = data?.map(item => ({
        id: item.id,
        track: item.tracks
      })) || [];

      set({ 
        playlistTracks: transformedTracks,
        error: null 
      });
    } catch (err) {
      const errorMessage = formatError(err);
      console.error('Failed to load playlist tracks:', err);
      set({ error: errorMessage || 'Failed to load playlist tracks' });
    } finally {
      set({ isLoading: false });
    }
  },

  createPlaylist: async (name, description) => {
    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('playlists')
        .insert({
          name,
          description,
          user_id: user.id
        })
        .select()
        .single();

      if (error) throw error;
      if (!data) throw new Error('Failed to create playlist');

      set((state) => ({
        playlists: [...state.playlists, data],
        error: null
      }));

      return data.id;
    } catch (err) {
      const errorMessage = formatError(err);
      set({ error: errorMessage });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  addTrackToPlaylist: async (playlistId, trackId) => {
    try {
      set({ isLoading: true, error: null });
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check if track is already in playlist
      const { data: existingTrack } = await supabase
        .from('playlist_tracks')
        .select('id')
        .eq('playlist_id', playlistId)
        .eq('track_id', trackId)
        .maybeSingle();

      if (existingTrack) {
        throw new Error('Track is already in this playlist');
      }

      const { data: existingTracks } = await supabase
        .from('playlist_tracks')
        .select('position')
        .eq('playlist_id', playlistId)
        .order('position', { ascending: false })
        .limit(1);

      const nextPosition = (existingTracks?.[0]?.position ?? -1) + 1;

      const { error } = await supabase
        .from('playlist_tracks')
        .insert({
          playlist_id: playlistId,
          track_id: trackId,
          position: nextPosition
        });

      if (error) throw error;

      // Refresh playlist tracks
      await get().loadPlaylistTracks(playlistId);
      set({ error: null });
    } catch (err) {
      const errorMessage = formatError(err);
      console.error('Failed to add track to playlist:', err);
      set({ error: errorMessage });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  removeTrackFromPlaylist: async (playlistId, trackId) => {
    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase
        .from('playlist_tracks')
        .delete()
        .eq('playlist_id', playlistId)
        .eq('track_id', trackId);

      if (error) throw error;

      // Refresh playlist tracks
      await get().loadPlaylistTracks(playlistId);
    } catch (err) {
      const errorMessage = formatError(err);
      set({ error: errorMessage });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  reorderPlaylistTracks: async (playlistId, oldIndex, newIndex) => {
    try {
      set({ isLoading: true, error: null });
      
      if (!supabase) {
        throw new Error('Database connection not initialized');
      }

      const tracks = get().playlistTracks;
      if (!tracks.length) {
        throw new Error('No tracks to reorder');
      }

      const newTracks = [...tracks];
      const [movedTrack] = newTracks.splice(oldIndex, 1);
      newTracks.splice(newIndex, 0, movedTrack);

      // Update local state immediately for optimistic UI
      set({ playlistTracks: newTracks });

      // Create track positions object for the database
      const trackPositions = newTracks.reduce((acc, track, index) => {
        acc[track.id] = index;
        return acc;
      }, {} as Record<string, number>);

      const { error } = await supabase.rpc('reorder_playlist_tracks', {
        playlist_id: playlistId,
        track_positions: trackPositions
      });

      if (error) {
        throw new Error(error.message || 'Failed to reorder tracks');
      }

      set({ error: null });
    } catch (err) {
      const errorMessage = formatError(err);
      console.error('Failed to reorder tracks:', err);
      set({ error: errorMessage || 'Failed to reorder tracks' });
      // Revert to original order on error
      await get().loadPlaylistTracks(playlistId);
    } finally {
      set({ isLoading: false });
    }
  },

  loadLikedTracks: async () => {
    try {
      set({ isLoading: true, error: null });
      const likedTracks = new Set<string>();
      
      if (!supabase) {
        throw new Error('Database connection not initialized');
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ likedTracks, error: null });
        return;
      }

      const { data, error } = await supabase
        .from('liked_tracks')
        .select('track_id')
        .eq('user_id', user.id);

      if (error) {
        throw new Error(error.message || 'Failed to load liked tracks');
      }
      
      data?.forEach(like => likedTracks.add(like.track_id));

      set({ 
        likedTracks,
        error: null,
        isLoading: false
      });
    } catch (err) {
      const errorMessage = formatError(err);
      console.error('Failed to load liked tracks:', err);
      set({ error: errorMessage || 'Failed to load liked tracks' });
    } finally {
      set({ isLoading: false });
    }
  },

  toggleLikeTrack: async (trackId) => {
    try {
      set({ isLoading: true, error: null });
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const isLiked = get().likedTracks.has(trackId);
      let error = null;

      if (isLiked) {
        // Remove like
        const { error: removeError } = await supabase
          .from('liked_tracks')
          .delete()
          .eq('user_id', user.id)
          .eq('track_id', trackId);

        error = removeError;

        set(state => ({
          likedTracks: new Set([...state.likedTracks].filter(id => id !== trackId))
        }));
      } else {
        // Check if track is already liked
        const { data: existing, error: checkError } = await supabase
          .from('liked_tracks')
          .select('id')
          .eq('user_id', user.id)
          .eq('track_id', trackId)
          .maybeSingle();

        error = checkError;

        // Only insert if not already liked
        if (!existing) {
          const { error: insertError } = await supabase
          .from('liked_tracks')
          .insert({
            user_id: user.id,
            track_id: trackId
          });

          error = insertError;
        }

        set(state => ({
          likedTracks: new Set([...state.likedTracks, trackId])
        }));
      }
      
      if (error) throw error;
      set({ error: null });
    } catch (err) {
      const errorMessage = formatError(err);
      console.error('Failed to toggle like:', err);
      set({ error: errorMessage || 'Failed to update track like status' });
    } finally {
      set({ isLoading: false });
    }
  }
}));