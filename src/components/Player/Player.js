import React, { useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Shuffle } from 'lucide-react';
import AlbumCover from '../AlbumCover/AlbumCover';

const Player = ({ 
  currentTrack, 
  isPlaying, 
  onPlayPause, 
  onNext, 
  onPrevious, 
  volume,
  onVolumeChange,
  isLooping,
  isShuffled,
  onToggleLoop,
  onToggleShuffle,
  isLoading,
  isMuted,
  onToggleMute,
  currentTime,
  duration,
  seekTo,
  formatTime
}) => {
  const handleVolumeChange = useCallback((e) => {
    onVolumeChange(parseFloat(e.target.value));
  }, [onVolumeChange]);

  const handleMuteClick = useCallback(() => {
    onToggleMute();
  }, [onToggleMute]);

  const handleProgressClick = useCallback((e) => {
    if (!duration) return;
    
    const progressBar = e.currentTarget;
    const clickPosition = e.clientX - progressBar.getBoundingClientRect().left;
    const progressBarWidth = progressBar.clientWidth;
    const clickPercentage = clickPosition / progressBarWidth;
    const newTime = clickPercentage * duration;
    
    seekTo(newTime);
  }, [duration, seekTo]);

  const handlePlayPause = useCallback(() => {
    onPlayPause();
  }, [onPlayPause]);

  const handleNext = useCallback(() => {
    onNext();
  }, [onNext]);

  const handlePrevious = useCallback(() => {
    onPrevious();
  }, [onPrevious]);

  const handleToggleShuffle = useCallback(() => {
    onToggleShuffle();
  }, [onToggleShuffle]);

  const handleToggleLoop = useCallback(() => {
    onToggleLoop();
  }, [onToggleLoop]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="player">
      <div className="player-left">
        <AlbumCover 
           coverUrl={currentTrack?.coverUrl} 
           title={currentTrack?.title}
           artist={currentTrack?.artist}
           size={80}
        />
        <div className="track-info">
          <h3>{currentTrack?.title || 'Выберите трек'}</h3>
          <p>{currentTrack?.artist || 'Исполнитель'}</p>
          {isLoading && <span className="loading-indicator">Загрузка...</span>}
        </div>
      </div>
      
      <div className="player-center">
        <div className="progress-container">
          <span className="time-current">{formatTime(currentTime)}</span>
          <div 
            className="progress-bar-container"
            onClick={handleProgressClick}
          >
            <div className="progress-bar-background"></div>
            <div 
              className="progress-bar-fill" 
              style={{ width: `${progress}%` }}
            ></div>
            <div 
              className="progress-bar-handle" 
              style={{ left: `${progress}%` }}
            ></div>
          </div>
          <span className="time-duration">{formatTime(duration)}</span>
        </div>

        <div className="player-controls">
          <button 
            className={isShuffled ? 'active' : ''} 
            onClick={handleToggleShuffle}
            title="Перемешать"
            disabled={isLoading}
          >
            <Shuffle />
          </button>
          
          <button 
            onClick={handlePrevious} 
            title="Предыдущий трек" 
            disabled={isLoading}
          >
            <SkipBack />
          </button>
          
          <button 
            onClick={handlePlayPause} 
            title={isPlaying ? 'Пауза' : 'Воспроизвести'}
            className="play-pause-btn"
            disabled={isLoading || !currentTrack}
          >
            {isPlaying ? <Pause /> : <Play />}
          </button>
          
          <button 
            onClick={handleNext} 
            title="Следующий трек" 
            disabled={isLoading}
          >
            <SkipForward />
          </button>
          
          <button 
            className={isLooping ? 'active' : ''} 
            onClick={handleToggleLoop}
            title="Повтор"
            disabled={isLoading}
          >
            <Repeat />
          </button>
        </div>
      </div>
      
      <div className="player-right">
        <div className="volume-control">
          <button 
            onClick={handleMuteClick}
            className="mute-btn"
            title={isMuted ? 'Включить звук' : 'Выключить звук'}
          >
            {isMuted ? <VolumeX /> : <Volume2 />}
          </button>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className={isMuted ? 'muted' : ''}
          />
          <span className="volume-percentage">
            {Math.round((isMuted ? 0 : volume) * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default React.memo(Player);