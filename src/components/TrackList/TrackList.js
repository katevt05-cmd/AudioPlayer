import React from 'react';
import { Heart } from 'lucide-react';
import AlbumCover from '../AlbumCover/AlbumCover';

const TrackList = ({ 
  tracks, 
  currentTrack, 
  onTrackSelect, 
  onToggleFavorite, 
  isFavorite,
  showAlbum = false,
  showGenre = false 
}) => {
  return (
    <div className="track-list">
      <div className="track-list-header">
        <h2>Список треков</h2>
      </div>
      <ul>
        {tracks.map((track, index) => (
          <li 
            key={track.id} 
            className={currentTrack?.id === track.id ? 'active' : ''}
          >
            <AlbumCover 
              coverUrl={track.coverUrl} 
              title={track.title}
              artist={track.artist}
              size={50}
            />
            <div className="track-main" onClick={() => onTrackSelect(index)}>
              <div className="track-primary-info">
                <span className="track-title">{track.title}</span>
                <span className="track-artist">{track.artist}</span>
              </div>
              <div className="track-secondary-info">
                {showAlbum && <span className="track-album">{track.album}</span>}
                {showGenre && <span className="track-genre">{track.genre}</span>}
                <span className="track-duration">{track.duration}</span>
              </div>
            </div>
            <button 
              className={`favorite-btn ${isFavorite(track.id) ? 'active' : ''}`}
              onClick={() => onToggleFavorite(track.id)}
              title={isFavorite(track.id) ? 'Удалить из избранного' : 'Добавить в избранное'}
            >
              <Heart size={18} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TrackList;