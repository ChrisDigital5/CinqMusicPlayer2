import React from 'react';
import { X, Music2, Globe, Lock, Calendar } from 'lucide-react';

interface TrackInfoDialogProps {
  track: {
    id: string;
    title: string;
    artist: string;
    genre: string;
    type: 'youtube' | 'local';
    is_public?: boolean;
    created_at?: string;
  };
  onClose: () => void;
}

export default function TrackInfoDialog({ track, onClose }: TrackInfoDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-secondary p-6 rounded-lg w-full max-w-md relative">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 p-2 hover:bg-background rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold mb-6">Track Information</h2>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 bg-background rounded-lg flex items-center justify-center">
              <Music2 className="w-12 h-12 text-primary opacity-50" />
            </div>
            <div>
              <h3 className="font-medium text-lg">{track.title}</h3>
              <p className="text-textSecondary">{track.artist}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between py-2 border-b border-gray-700">
              <span className="text-textSecondary">Genre</span>
              <span className="text-sm px-2 py-1 bg-primary/20 text-primary rounded-full">
                {track.genre}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-700">
              <span className="text-textSecondary">Type</span>
              <span className="capitalize">{track.type}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-700">
              <span className="text-textSecondary">Visibility</span>
              <span className="flex items-center gap-1">
                {track.is_public ? (
                  <>
                    <Globe className="w-4 h-4" />
                    Public
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Private
                  </>
                )}
              </span>
            </div>

            {track.created_at && (
              <div className="flex items-center justify-between py-2 border-b border-gray-700">
                <span className="text-textSecondary">Added</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(track.created_at).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}