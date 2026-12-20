import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';
import { supabase } from '../lib/supabase';
import { getAudioMetadata } from '../lib/metadata';

type Genre = 'DANCEHALL' | 'CHUTNEY' | 'SOCA' | 'DRILL' | 'RAP/HIP-HOP' | 'CALYPSO' | 'GOSPEL';
const GENRES: Genre[] = ['DANCEHALL', 'CHUTNEY', 'SOCA', 'DRILL', 'RAP/HIP-HOP', 'CALYPSO', 'GOSPEL'];

function UploadSection() {
  const [isUploading, setIsUploading] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<Genre>('DANCEHALL');
  const [isPublic, setIsPublic] = useState(false);
  const [customArtist, setCustomArtist] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addTrack, checkDuplicate } = usePlayerStore();

  const getYouTubeVideoTitle = async (videoId: string) => {
    try {
      const response = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
      const data = await response.json();
      return data.title || 'Unknown Title';
    } catch (error) {
      console.error('Error fetching video title:', error);
      return 'Unknown Title';
    }
  };

  const handleYoutubeUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl || !customArtist) return;

    const videoId = youtubeUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];
    
    if (!videoId) {
      setError('Please enter a valid YouTube URL');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      const isDuplicate = await checkDuplicate(videoId);
      if (isDuplicate) {
        setError('This track has already been added to your library');
        return;
      }

      const videoTitle = await getYouTubeVideoTitle(videoId);

      await addTrack({
        title: videoTitle,
        artist: customArtist,
        type: 'youtube',
        url: videoId,
        thumbnail: `https://img.youtube.com/vi/${videoId}/0.jpg`,
        genre: selectedGenre,
        is_public: isPublic
      });

      setYoutubeUrl('');
      setCustomArtist('');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add YouTube track');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !customArtist) return;

    try {
      setIsUploading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Please sign in to upload files');
        return;
      }

      const metadata = await getAudioMetadata(file);
      const url = URL.createObjectURL(file);

      const isDuplicate = await checkDuplicate(url);
      if (isDuplicate) {
        setError('This track has already been added to your library');
        return;
      }
      
      await addTrack({
        title: metadata.title,
        artist: customArtist,
        type: 'local',
        url: url,
        thumbnail: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=60',
        genre: selectedGenre,
        is_public: isPublic
      });

      setCustomArtist('');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
      {error && (
        <div className="col-span-full mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm">
          {error}
        </div>
      )}

      <div className="bg-secondary p-4 md:p-6 rounded-lg">
        <h2 className="text-lg md:text-xl font-bold mb-4">Upload from YouTube</h2>
        <form onSubmit={handleYoutubeUpload} className="space-y-4">
          <div className="relative">
            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-textSecondary" />
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="Paste YouTube URL here"
              className="w-full pl-10 pr-4 py-2 bg-background rounded-md text-text placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <input
              type="text"
              value={customArtist}
              onChange={(e) => setCustomArtist(e.target.value)}
              placeholder="Artist Name"
              className="w-full px-4 py-2 bg-background rounded-md text-text placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value as Genre)}
              className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {GENRES.map((genre) => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="youtubePublic"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded bg-background border-gray-600 text-primary focus:ring-primary"
            />
            <label htmlFor="youtubePublic">Make track public</label>
          </div>
          <button
            type="submit"
            disabled={isUploading || !youtubeUrl || !customArtist}
            className="w-full bg-primary hover:bg-hover text-white py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="w-5 h-5" />
            {isUploading ? 'Adding...' : 'Add from YouTube'}
          </button>
        </form>
      </div>

      <div className="bg-secondary p-4 md:p-6 rounded-lg">
        <h2 className="text-lg md:text-xl font-bold mb-4">Upload Local File</h2>
        <div className="space-y-4">
          <div>
            <input
              type="text"
              value={customArtist}
              onChange={(e) => setCustomArtist(e.target.value)}
              placeholder="Artist Name"
              className="w-full px-4 py-2 bg-background rounded-md text-text placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value as Genre)}
              className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {GENRES.map((genre) => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="localPublic"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded bg-background border-gray-600 text-primary focus:ring-primary"
            />
            <label htmlFor="localPublic">Make track public</label>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="audio/*"
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className={`w-full bg-primary hover:bg-hover text-white py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              isUploading || !customArtist ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Upload className="w-5 h-5" />
            {isUploading ? 'Uploading...' : 'Choose Audio File'}
          </label>
          <p className="text-sm text-textSecondary text-center">
            Supported formats: MP3, WAV, OGG
          </p>
        </div>
      </div>
    </div>
  );
}

export default UploadSection;