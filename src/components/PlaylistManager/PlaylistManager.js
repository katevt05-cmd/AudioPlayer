import React, { useState } from 'react';
import { Plus, Trash2, Play, List } from 'lucide-react';

const PlaylistManager = ({ 
  playlists, 
  onCreatePlaylist, 
  onDeletePlaylist, 
  onAddToPlaylist, 
  onPlayPlaylist,
  currentTrack 
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState(
    Object.keys(playlists).length > 0 ? Object.keys(playlists)[0] : ''
  );

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      onCreatePlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
      setSelectedPlaylist(newPlaylistName.trim());
    }
  };

  const handleAddToPlaylist = () => {
    if (selectedPlaylist && currentTrack) {
      onAddToPlaylist(selectedPlaylist, currentTrack.id);
    }
  };

  return (
    <div className="playlist-manager">
      <h3>
        <List size={20} />
        Управление плейлистами
      </h3>
      
      <div className="playlist-create">
        <input
          type="text"
          placeholder="Название нового плейлиста"
          value={newPlaylistName}
          onChange={(e) => setNewPlaylistName(e.target.value)}
        />
        <button onClick={handleCreatePlaylist}>
          <Plus size={16} />
          Создать
        </button>
      </div>

      {currentTrack && Object.keys(playlists).length > 0 && (
        <div className="playlist-add">
          <select 
            value={selectedPlaylist} 
            onChange={(e) => setSelectedPlaylist(e.target.value)}
          >
            {Object.keys(playlists).map(name => (
              <option key={name} value={name}>{name} ({playlists[name].length} треков)</option>
            ))}
          </select>
          <button onClick={handleAddToPlaylist} disabled={!selectedPlaylist}>
            <Plus size={16} />
            Добавить текущий трек
          </button>
        </div>
      )}

      <div className="playlists-list">
        {Object.keys(playlists).length === 0 ? (
          <p className="no-playlists">Плейлисты не созданы</p>
        ) : (
          Object.keys(playlists).map(name => (
            <div key={name} className="playlist-item">
              <div className="playlist-info">
                <span className="playlist-name">{name}</span>
                <span className="playlist-count">{playlists[name].length} треков</span>
              </div>
              <div className="playlist-actions">
                <button 
                  onClick={() => onPlayPlaylist(playlists[name])}
                  title="Воспроизвести плейлист"
                >
                  <Play size={16} />
                </button>
                <button 
                  onClick={() => onDeletePlaylist(name)}
                  title="Удалить плейлист"
                  className="delete-btn"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PlaylistManager;