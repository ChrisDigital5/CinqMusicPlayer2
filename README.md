# Cinq Music Player

A modern, feature-rich music streaming platform built with React, TypeScript, and Supabase.

## Features

### Core Features
- ✅ User Authentication
  - Email/Password authentication
  - Protected routes and content
  - User session management
  - Admin user support

- ✅ Music Playback
  - Support for both YouTube and local audio files
  - Continuous playback with queue management
  - Play/Pause, Next/Previous controls
  - Volume control
  - Loop/Repeat functionality
  - Background playback
  - Mobile-optimized playback
  - Double-tap to play/pause
  - Auto-pause on tab visibility change

- ✅ Library Management
  - Track uploading (local files)
  - YouTube track importing
  - Track editing and deletion
  - Genre categorization
  - Public/Private track visibility
  - Duplicate track detection

- ✅ Playlist Features
  - Create and manage playlists
  - Add/Remove tracks
  - Drag-and-drop reordering
  - Like/Unlike tracks
  - Queue management
  - Shuffle play support

- ✅ Artist Features
  - Artist profiles with social links
  - Profile verification badges
  - Artist following system
  - Bio and profile image
  - Track management per artist
  - Automatic artist profile creation

- ✅ Social Features
  - Share tracks and artist profiles
  - Follow artists
  - Public/Private content settings
  - Like tracks
  - Web Share API support

### UI/UX Features
- ✅ Responsive design
- ✅ Mobile-friendly navigation
- ✅ Dark/Light theme support
- ✅ Loading states and error handling
- ✅ Drag-and-drop functionality
- ✅ Toast notifications
- ✅ Confirmation dialogs
- ✅ Performance optimizations
  - Image lazy loading
  - Mobile-optimized playback quality
  - Touch interaction improvements
  - Reduced motion support
  - Hardware acceleration

## Tech Stack

- **Frontend**
  - React 18
  - TypeScript
  - Tailwind CSS
  - Zustand (State Management)
  - React Router
  - Lucide Icons
  - DND Kit (Drag and Drop)
  - React YouTube

- **Backend/Database**
  - Supabase
    - PostgreSQL Database
    - Authentication
    - Row Level Security
    - Storage for media files
    - Real-time subscriptions

## Getting Started

1. Clone the repository
\`\`\`bash
git clone https://github.com/ChrisDigital5/CinqMusicPlayer2.git
cd CinqMusicPlayer2
\`\`\`

2. Install dependencies
\`\`\`bash
npm install
\`\`\`

3. Set up environment variables
\`\`\`bash
cp .env.example .env
\`\`\`
Edit \`.env\` with your Supabase credentials.

4. Start the development server
\`\`\`bash
npm run dev
\`\`\`

## Environment Variables

Required environment variables:
\`\`\`
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
\`\`\`

## Database Schema

The application uses the following main tables:

- \`tracks\`: Stores music tracks (both YouTube and local)
- \`playlists\`: Manages user playlists
- \`playlist_tracks\`: Links tracks to playlists with ordering
- \`artist_profiles\`: Stores artist information and social links
- \`liked_tracks\`: Tracks user likes
- \`artist_followers\`: Manages artist following relationships
- \`admin_users\`: Stores admin user information
- \`user_profiles\`: Stores user profile information

## Performance Optimizations

- Image lazy loading and optimization
- Mobile-specific optimizations:
  - Reduced animation duration
  - Hardware acceleration
  - Touch interaction improvements
  - Playback quality adjustments
- Reduced motion support
- Efficient state management with Zustand
- Optimized YouTube player integration
- Smart component rendering

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [Supabase](https://supabase.io/) for the backend infrastructure
- [Tailwind CSS](https://tailwindcss.com/) for the styling system
- [Lucide](https://lucide.dev/) for the beautiful icons
- [React YouTube](https://www.npmjs.com/package/react-youtube) for YouTube integration
- [DND Kit](https://dndkit.com/) for drag and drop functionality