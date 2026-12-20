import React, { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';

function Search() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="relative max-w-2xl">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-textSecondary" />
          <input
            type="text"
            placeholder="Search for songs, artists, or playlists"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-secondary rounded-full text-text placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {searchQuery ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Search results will be populated here */}
          <div className="bg-secondary p-4 rounded-lg hover:bg-opacity-80 transition-colors cursor-pointer">
            <p className="text-textSecondary">No results found for "{searchQuery}"</p>
          </div>
        </div>
      ) : (
        <div className="text-center text-textSecondary">
          <p>Enter a search term to find songs, artists, or playlists</p>
        </div>
      )}
    </div>
  );
}

export default Search;