import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { formatError, retryOperation } from '../lib/supabase';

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
  position?: number;
}

interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  volume: number;
  isLooping: boolean;
  queue: Track[];
  queueIndex: number;
  library: Track[];
  isInitialized: boolean;
  error: string | null;
  isLoading: boolean;
  setCurrentTrack: (track: Track) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  setIsLooping: (isLooping: boolean) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  playNext: () => void;
  playPrevious: () => void;
  addTrack: (track: Omit<Track, 'id'>) => Promise<void>;
  removeTrack: (trackId: string) => Promise<void>;
  loadLibrary: () => Promise<void>;
  updateTrack: (trackId: string, updates: Partial<Track>) => Promise<void>;
  checkDuplicate: (url: string) => Promise<boolean>;
  reorderTracks: (startIndex: number, endIndex: number) => Promise<void>;
  setQueue: (tracks: Track[]) => void;
  reorderQueue: (startIndex: number, endIndex: number) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  isPlaying: false,
  volume: 1,
  isLooping: false,
  queue: [],
  queueIndex: 0,
  library: [],
  isInitialized: false,
  error: null,
  isLoading: false,
  
  setCurrentTrack: (track) => {
    const state = get();
    const queueIndex = state.queue.findIndex(t => t.id === track.id);
    set({ 
      currentTrack: track,
      queueIndex: queueIndex >= 0 ? queueIndex : state.queueIndex
    });
  },

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setVolume: (volume) => set({ volume }),
  setIsLooping: (isLooping) => set({ isLooping }),
  
  addToQueue: (track) => set((state) => ({ 
    queue: [...state.queue, track],
    currentTrack: state.currentTrack || track
  })),

  removeFromQueue: (trackId) => set((state) => {
    const newQueue = state.queue.filter((track) => track.id !== trackId);
    const newIndex = state.queueIndex >= newQueue.length ? newQueue.length - 1 : state.queueIndex;
    return {
      queue: newQueue,
      queueIndex: newIndex,
      currentTrack: newQueue[newIndex] || null
    };
  }),

  clearQueue: () => set({ queue: [], queueIndex: 0, currentTrack: null }),

  setQueue: (tracks) => set({ 
    queue: tracks,
    queueIndex: 0,
    currentTrack: tracks[0] || null,
    isPlaying: tracks.length > 0
  }),
  

  reorderQueue: (startIndex, endIndex) => set((state) => {
    const newQueue = [...state.queue];
    const [movedTrack] = newQueue.splice(startIndex, 1);
    newQueue.splice(endIndex, 0, movedTrack);

    let newIndex = state.queueIndex;
    if (startIndex === state.queueIndex) {
      newIndex = endIndex;
    } else if (startIndex < state.queueIndex && endIndex >= state.queueIndex) {
      newIndex--;
    } else if (startIndex > state.queueIndex && endIndex <= state.queueIndex) {
      newIndex++;
    }

    return {
      queue: newQueue,
      queueIndex: newIndex
    };
  }),

  playNext: () => {
    const state = get();
    const nextIndex = state.queueIndex + 1;
    
    if (nextIndex < state.queue.length) {
      set({ 
        currentTrack: state.queue[nextIndex],
        queueIndex: nextIndex,
        isPlaying: true 
      });
    } else if (state.isLooping) {
      set({
        currentTrack: state.queue[0],
        queueIndex: 0,
        isPlaying: true
      });
    } else {
      set({ isPlaying: false });
    }
  },

  playPrevious: () => {
    const state = get();
    const prevIndex = state.queueIndex - 1;
    
    if (prevIndex >= 0) {
      set({ 
        currentTrack: state.queue[prevIndex],
        queueIndex: prevIndex,
        isPlaying: true 
      });
    }
  },

  loadLibrary: async () => {
    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ library: [], queue: [], isInitialized: true });
        return;
      }

      const { data, error } = await supabase
        .from('tracks')
        .select('*')
        .or(`user_id.eq.${user.id},is_public.eq.true`)
        .order('position');

      if (error) throw error;

      const sortedTracks = (data || []).sort((a, b) => (a.position || 0) - (b.position || 0));

      set({ 
        library: sortedTracks,
        queue: sortedTracks,
        currentTrack: get().currentTrack || sortedTracks[0] || null,
        isInitialized: true,
        error: null
      });
    } catch (error) {
      const errorMessage = formatError(error);
      console.error('Failed to load library:', errorMessage);
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  addTrack: async (track) => {
    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const trackId = track.type === 'youtube' ? track.url : crypto.randomUUID();

      const { data, error } = await supabase
        .from('tracks')
        .insert({
          id: trackId,
          title: track.title,
          artist: track.artist,
          type: track.type,
          url: track.url,
          thumbnail: track.thumbnail,
          genre: track.genre,
          is_public: track.is_public,
          user_id: user.id,
          position: track.position || 0
        })
        .select()
        .single();

      if (error) throw error;
      if (!data) throw new Error('Failed to create track');

      const newTrack = { ...track, id: data.id };
      
      set((state) => {
        const newLibrary = [...state.library, newTrack];
        const newQueue = state.queue.length === 0 ? [newTrack] : state.queue;
        return {
          library: newLibrary,
          queue: newQueue,
          currentTrack: state.currentTrack || newTrack,
          error: null
        };
      });
    } catch (error) {
      const errorMessage = formatError(error);
      console.error('Error adding track:', errorMessage);
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  removeTrack: async (trackId) => {
    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase
        .from('tracks')
        .delete()
        .eq('id', trackId);

      if (error) throw error;

      set((state) => ({
        library: state.library.filter((track) => track.id !== trackId),
        queue: state.queue.filter((track) => track.id !== trackId),
        currentTrack: state.currentTrack?.id === trackId ? null : state.currentTrack,
        error: null
      }));
    } catch (error) {
      const errorMessage = formatError(error);
      console.error('Error removing track:', errorMessage);
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  updateTrack: async (trackId, updates) => {
    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase
        .from('tracks')
        .update(updates)
        .eq('id', trackId);

      if (error) throw error;

      set((state) => ({
        library: state.library.map(track => 
          track.id === trackId ? { ...track, ...updates } : track
        ),
        queue: state.queue.map(track =>
          track.id === trackId ? { ...track, ...updates } : track
        ),
        currentTrack: state.currentTrack?.id === trackId 
          ? { ...state.currentTrack, ...updates }
          : state.currentTrack,
        error: null
      }));
    } catch (error) {
      const errorMessage = formatError(error);
      console.error('Error updating track:', errorMessage);
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  checkDuplicate: async (url) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('tracks')
        .select('id')
        .eq('user_id', user.id)
        .eq('url', url)
        .maybeSingle();

      if (error) throw error;
      return !!data;
    } catch (error) {
      console.error('Error checking for duplicate:', formatError(error));
      throw error;
    }
  },

  reorderTracks: async (startIndex, endIndex) => {
    try {
      set({ isLoading: true, error: null });

      const state = get();
      const newLibrary = [...state.library];
      const [movedTrack] = newLibrary.splice(startIndex, 1);
      newLibrary.splice(endIndex, 0, movedTrack);

      const updatedLibrary = newLibrary.map((track, index) => ({
        ...track,
        position: index
      }));

      set({ library: updatedLibrary, error: null });

      const { error } = await supabase.rpc('reorder_tracks', {
        track_ids: updatedLibrary.map(track => track.id),
        new_positions: updatedLibrary.map(track => track.position)
      });

      if (error) throw error;
    } catch (error) {
      const errorMessage = formatError(error);
      console.error('Error reordering tracks:', errorMessage);
      set({ error: errorMessage });
      get().loadLibrary(); // Reload library to restore original order
    } finally {
      set({ isLoading: false });
    }
  }
}));