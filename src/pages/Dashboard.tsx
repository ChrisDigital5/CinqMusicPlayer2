import React, { useState } from 'react';
import { Music, PlayCircle } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';
import UploadSection from '../components/UploadSection';
import LibrarySection from '../components/LibrarySection';
import ArtistManagement from '../components/ArtistManagement';

function Dashboard() {
  const [activeTab, setActiveTab] = useState<'library' | 'artists'>('library');
  const { library } = usePlayerStore();

  return (
    <div className="p-4 md:p-8">
      {/* Upload Section */}
      <UploadSection />

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-700">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('library')}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === 'library'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-textSecondary hover:text-text hover:border-gray-700'
              }`}
            >
              Your Library
            </button>
            <button
              onClick={() => setActiveTab('artists')}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === 'artists'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-textSecondary hover:text-text hover:border-gray-700'
              }`}
            >
              Artist Management
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'library' ? (
        <>
          <LibrarySection />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-secondary p-4 md:p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base md:text-lg font-semibold">Library Size</h3>
                <Music className="w-5 h-5 md:w-6 md:h-6 text-primary" />
              </div>
              <p className="text-2xl md:text-3xl font-bold">{library.length}</p>
              <p className="text-textSecondary">Total tracks</p>
            </div>

            <div className="bg-secondary p-4 md:p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base md:text-lg font-semibold">YouTube Videos</h3>
                <PlayCircle className="w-5 h-5 md:w-6 md:h-6 text-primary" />
              </div>
              <p className="text-2xl md:text-3xl font-bold">
                {library.filter(track => track.type === 'youtube').length}
              </p>
              <p className="text-textSecondary">From YouTube</p>
            </div>

            <div className="bg-secondary p-4 md:p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base md:text-lg font-semibold">Local Files</h3>
                <Music className="w-5 h-5 md:w-6 md:h-6 text-primary" />
              </div>
              <p className="text-2xl md:text-3xl font-bold">
                {library.filter(track => track.type === 'local').length}
              </p>
              <p className="text-textSecondary">Local tracks</p>
            </div>
          </div>
        </>
      ) : (
        <ArtistManagement />
      )}
    </div>
  );
}

export default Dashboard;