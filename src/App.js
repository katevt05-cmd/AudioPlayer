import React, { useState, useEffect } from 'react';
import Player from './components/Player/Player';
import TrackList from './components/TrackList/TrackList';
import Tabs from './components/Tabs/Tabs';
import Search from './components/Search/Search';
import PlaylistManager from './components/PlaylistManager/PlaylistManager';
import Notification from './components/Notification/Notification';
import SortControls from './components/SortControls/SortControls';
import useAudioPlayer from './hooks/useAudioPlayer';
import useYandexDisk from './hooks/useYandexDisk';
import tracks from './data/tracks.json';
import './App.css';

function App() {
  const { processedTracks, loading } = useYandexDisk(tracks);
  const audioPlayer = useAudioPlayer(processedTracks);
  const [notification, setNotification] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');

  const convertDurationToSeconds = (duration) => {
    const parts = duration.split(':');
    if (parts.length === 2) {
      return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    }
    return 0;
  };

  const getSortedTracks = (tracksToSort) => {
    const sorted = [...tracksToSort].sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === 'duration') {
        aValue = convertDurationToSeconds(aValue);
        bValue = convertDurationToSeconds(bValue);
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  };

  const getFilteredTracks = () => {
    let filtered = processedTracks;

    if (activeTab === 'favorites') {
      filtered = processedTracks.filter(track => audioPlayer.favorites.includes(track.id));
    } else if (activeTab === 'playlists') {
      return [];
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(track =>
        track.title.toLowerCase().includes(term) ||
        track.artist.toLowerCase().includes(term) ||
        (track.album && track.album.toLowerCase().includes(term)) ||
        (track.genre && track.genre.toLowerCase().includes(term))
      );
    }

    return getSortedTracks(filtered);
  };

  const filteredTracks = getFilteredTracks();

  useEffect(() => {
    if (audioPlayer.currentTrack) {
      let message = `Сейчас играет: ${audioPlayer.currentTrack.title} - ${audioPlayer.currentTrack.artist}`;
      if (audioPlayer.isLooping) {
        message += ' (режим повтора)';
      }
      if (audioPlayer.isShuffled) {
        message += ' (перемешанный плейлист)';
      }
      setNotification(message);
    }
  }, [audioPlayer.currentTrack, audioPlayer.isLooping, audioPlayer.isShuffled]);

  const clearNotification = () => {
    setNotification('');
  };

  const handlePlayPlaylist = (playlistTrackIds) => {
    audioPlayer.playPlaylist(playlistTrackIds);
    setNotification('Запуск плейлиста...');
  };

  const handleSortChange = (newSortBy, newSortOrder) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Загрузка треков с Яндекс.Диска...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <Notification 
        message={notification}
        onClose={clearNotification}
        duration={3000}
      />

      <Search 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />
      
      <Tabs 
        activeTab={activeTab}
        onTabChange={setActiveTab}
        playlistsCount={Object.keys(audioPlayer.playlists).length}
      />
      
      {activeTab === 'playlists' ? (
        <PlaylistManager 
          playlists={audioPlayer.playlists}
          onCreatePlaylist={audioPlayer.createPlaylist}
          onDeletePlaylist={audioPlayer.deletePlaylist}
          onAddToPlaylist={audioPlayer.addToPlaylist}
          onPlayPlaylist={handlePlayPlaylist}
          currentTrack={audioPlayer.currentTrack}
        />
      ) : (
        <>
          <SortControls 
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortChange={handleSortChange}
          />
          <TrackList 
            tracks={filteredTracks}
            currentTrack={audioPlayer.currentTrack}
            onTrackSelect={(index) => {
              const originalIndex = processedTracks.findIndex(track => track.id === filteredTracks[index].id);
              audioPlayer.setCurrentTrackIndex(originalIndex);
            }}
            onToggleFavorite={audioPlayer.toggleFavorite}
            isFavorite={audioPlayer.isFavorite}
            showAlbum={true}
            showGenre={true}
          />
        </>
      )}
      
      <Player 
        currentTrack={audioPlayer.currentTrack}
        isPlaying={audioPlayer.isPlaying}
        onPlayPause={audioPlayer.playPause}
        onNext={audioPlayer.nextTrack}
        onPrevious={audioPlayer.previousTrack}
        volume={audioPlayer.volume}
        onVolumeChange={audioPlayer.setVolume}
        isLooping={audioPlayer.isLooping}
        isShuffled={audioPlayer.isShuffled}
        onToggleLoop={audioPlayer.toggleLoop}
        onToggleShuffle={audioPlayer.toggleShuffle}
        isLoading={audioPlayer.isLoading}
        isMuted={audioPlayer.isMuted}
        onToggleMute={audioPlayer.toggleMute}
        currentTime={audioPlayer.currentTime}
        duration={audioPlayer.duration}
        seekTo={audioPlayer.seekTo}
        formatTime={audioPlayer.formatTime}
      />
    </div>
  );
}

export default App;