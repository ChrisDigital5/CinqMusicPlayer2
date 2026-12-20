import React, { useState, useRef } from 'react';
import { X, Upload, Loader2, BadgeCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface EditArtistProfileDialogProps {
  artistName: string;
  onClose: () => void;
  onUpdate: () => void;
}

export default function EditArtistProfileDialog({ artistName, onClose, onUpdate }: EditArtistProfileDialogProps) {
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profileId, setProfileId] = useState<string | null>(null);

  React.useEffect(() => {
    loadProfile();
  }, [artistName]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      setError('');

      const { data, error: profileError } = await supabase
        .from('artist_profiles')
        .select('*')
        .eq('name', artistName)
        .single();

      if (profileError && profileError.code !== 'PGRST116') throw profileError;

      if (data) {
        setProfileId(data.id);
        setBio(data.bio || '');
        setProfileImage(data.profile_image || '');
        setFacebookUrl(data.facebook_url || '');
        setInstagramUrl(data.instagram_url || '');
        setTwitterUrl(data.twitter_url || '');
        setYoutubeUrl(data.youtube_url || '');
        setWebsiteUrl(data.website_url || '');
        setIsVerified(data.is_verified || false);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      alert('Please select an image file');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      setUploadProgress(0);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('artist-profiles')
        .upload(filePath, file, {
          upsert: true,
          onUploadProgress: (progress) => {
            setUploadProgress((progress.loaded / progress.total) * 100);
          }
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('artist-profiles')
        .getPublicUrl(filePath);

      setProfileImage(publicUrl);
    } catch (err) {
      console.error('Error uploading image:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
    }
  };

  const validateUrls = () => {
    const urlPattern = /^https?:\/\/.+/i;
    const urls = {
      'Profile Image': profileImage,
      'Facebook URL': facebookUrl,
      'Instagram URL': instagramUrl,
      'Twitter URL': twitterUrl,
      'YouTube URL': youtubeUrl,
      'Website URL': websiteUrl
    };

    for (const [name, url] of Object.entries(urls)) {
      if (url && !urlPattern.test(url)) {
        throw new Error(`${name} must be a valid URL starting with http:// or https://`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      setError('');

      // Validate URLs
      validateUrls();

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const profileData = {
        id: profileId || crypto.randomUUID(),
        name: artistName,
        bio: bio || null,
        profile_image: profileImage || null,
        facebook_url: facebookUrl || null,
        instagram_url: instagramUrl || null,
        twitter_url: twitterUrl || null,
        youtube_url: youtubeUrl || null,
        website_url: websiteUrl || null,
        is_verified: isVerified,
        user_id: user.id
      };

      const { error: upsertError } = await supabase
        .from('artist_profiles')
        .upsert(profileData);

      if (upsertError) throw upsertError;

      onUpdate();
      onClose();
    } catch (err) {
      console.error('Error saving profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-secondary p-6 rounded-lg w-full max-w-md relative max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 p-2 hover:bg-background rounded-full transition-colors"
          disabled={isLoading}
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold mb-6">Edit Artist Profile</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Verification Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isVerified"
                checked={isVerified}
                onChange={(e) => setIsVerified(e.target.checked)}
                className="w-4 h-4 text-primary bg-background border-gray-600 rounded focus:ring-primary"
                disabled={isLoading}
              />
              <label htmlFor="isVerified" className="ml-2 flex items-center gap-2">
                Verified Artist
                <BadgeCheck className={`w-5 h-5 ${isVerified ? 'text-primary' : 'text-gray-500'}`} />
              </label>
            </div>
          </div>

          {/* Profile Image */}
          <div>
            <label className="block text-sm font-medium mb-1">Profile Image</label>
            <div className="flex items-center gap-4">
              {profileImage && (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-16 h-16 rounded-full object-cover"
                />
              )}
              <div className="flex-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-2 bg-background rounded-md hover:bg-opacity-80 transition-colors flex items-center justify-center gap-2"
                  disabled={isLoading}
                >
                  {isLoading && uploadProgress > 0 ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Uploading... {Math.round(uploadProgress)}%
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Upload Image
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label htmlFor="bio" className="block text-sm font-medium mb-1">
              Bio
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              rows={4}
              disabled={isLoading}
            />
          </div>

          {/* Social Media Links */}
          <div className="space-y-3">
            <div>
              <label htmlFor="facebook" className="block text-sm font-medium mb-1">
                Facebook URL
              </label>
              <input
                type="url"
                id="facebook"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="https://facebook.com/..."
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="instagram" className="block text-sm font-medium mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                id="instagram"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="https://instagram.com/..."
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="twitter" className="block text-sm font-medium mb-1">
                Twitter URL
              </label>
              <input
                type="url"
                id="twitter"
                value={twitterUrl}
                onChange={(e) => setTwitterUrl(e.target.value)}
                className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="https://twitter.com/..."
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="youtube" className="block text-sm font-medium mb-1">
                YouTube URL
              </label>
              <input
                type="url"
                id="youtube"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="https://youtube.com/..."
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="website" className="block text-sm font-medium mb-1">
                Website URL
              </label>
              <input
                type="url"
                id="website"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="w-full px-4 py-2 bg-background rounded-md text-text focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="https://..."
                disabled={isLoading}
              />
            </div>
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