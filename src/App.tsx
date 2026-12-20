import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import Home from './pages/Home';
import Search from './pages/Search';
import Library from './pages/Library';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import ArtistProfile from './pages/ArtistProfile';
import GenrePage from './pages/GenrePage';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="relative min-h-screen overflow-x-hidden bg-background text-text">
          <Sidebar />
          <main className="min-h-screen pb-28 md:pl-64">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/library" element={<Library />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/artist/:artist" element={<ArtistProfile />} />
              <Route path="/genre/:genre" element={<GenrePage />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
          <Player />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;