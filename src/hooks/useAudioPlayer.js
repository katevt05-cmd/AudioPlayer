import { useState, useRef, useEffect, useCallback } from 'react';

const useAudioPlayer = (tracks) => {
  const loadState = () => {
    try {
      const savedState = localStorage.getItem('audioPlayerState');
      return savedState ? JSON.parse(savedState) : {};
    } catch (error) {
      return {};
    }
  };

  const savedState = loadState();
  
  const [currentTrackIndex, setCurrentTrackIndex] = useState(savedState.currentTrackIndex || 0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(savedState.volume ?? 0.7);
  const [isLooping, setIsLooping] = useState(savedState.isLooping || false);
  const [isShuffled, setIsShuffled] = useState(savedState.isShuffled || false);
  const [favorites, setFavorites] = useState(savedState.favorites || []);
  const [playlists, setPlaylists] = useState(savedState.playlists || {});
  const [shuffledOrder, setShuffledOrder] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(savedState.isMuted || false);
  const [previousVolume, setPreviousVolume] = useState(savedState.volume ?? 0.7);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef(new Audio());
  const volumeRef = useRef(savedState.volume ?? 0.7);
  const wasPlayingRef = useRef(false);

  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    const stateToSave = {
      currentTrackIndex,
      volume,
      isLooping,
      isShuffled,
      favorites,
      playlists,
      isMuted
    };
    localStorage.setItem('audioPlayerState', JSON.stringify(stateToSave));
  }, [currentTrackIndex, volume, isLooping, isShuffled, favorites, playlists, isMuted]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);
  useEffect(() => {
    if (tracks.length > 0) {
      const order = Array.from({ length: tracks.length }, (_, i) => i);
      if (isShuffled) {
        const shuffled = [...order];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setShuffledOrder(shuffled);
      } else {
        setShuffledOrder(order);
      }
    }
  }, [tracks, isShuffled]);

  const getNextTrackIndex = useCallback((currentIndex) => {
    if (isShuffled && shuffledOrder.length > 0) {
      const currentPosition = shuffledOrder.indexOf(currentIndex);
      const nextPosition = (currentPosition + 1) % shuffledOrder.length;
      return shuffledOrder[nextPosition];
    }
    return (currentIndex + 1) % tracks.length;
  }, [isShuffled, shuffledOrder, tracks.length]);

  const getPrevTrackIndex = useCallback((currentIndex) => {
    if (isShuffled && shuffledOrder.length > 0) {
      const currentPosition = shuffledOrder.indexOf(currentIndex);
      const prevPosition = (currentPosition - 1 + shuffledOrder.length) % shuffledOrder.length;
      return shuffledOrder[prevPosition];
    }
    return (currentIndex - 1 + tracks.length) % tracks.length;
  }, [isShuffled, shuffledOrder, tracks.length]);

  const nextTrack = useCallback(() => {
    setCurrentTrackIndex(currentIndex => {
      const nextIndex = getNextTrackIndex(currentIndex);
      return nextIndex;
    });
    setIsPlaying(true);
  }, [getNextTrackIndex]);

  const previousTrack = useCallback(() => {
    setCurrentTrackIndex(currentIndex => {
      const prevIndex = getPrevTrackIndex(currentIndex);
      return prevIndex;
    });
    setIsPlaying(true);
  }, [getPrevTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    
    const handleEnded = () => {
      if (isLooping) {
        audio.currentTime = 0;
        setCurrentTime(0);
        audio.play().catch(e => console.log('Play interrupted:', e));
      } else {
        nextTrack();
      }
    };

    const handleLoadStart = () => {
      setIsLoading(true);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
      setDuration(audio.duration || 0);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    
    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [isLooping, nextTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    const wasPlaying = wasPlayingRef.current;

    if (currentTrack?.audioUrl) {
      audio.src = currentTrack.audioUrl;
      
      const currentTimeBeforeLoad = audio.currentTime;
      
      if (wasPlaying) {
        audio.play().catch(e => {
          console.log('Auto-play interrupted:', e);
          setIsPlaying(false);
        });
      }
      
      if (currentTimeBeforeLoad > 0 && audio.currentTime === 0) {
        audio.currentTime = currentTimeBeforeLoad;
      }
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    wasPlayingRef.current = isPlaying;
    
    if (isPlaying && currentTrack?.audioUrl) {
      audio.play().catch(e => {
        console.log('Play failed:', e);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    audio.loop = isLooping;
  }, [isLooping]);

  const setVolumeSmooth = useCallback((newVolume) => {
    setVolume(newVolume);
    
    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    if (isMuted) {
      setIsMuted(false);
    } else {
      setIsMuted(true);
      setPreviousVolume(volume);
    }
  }, [isMuted, volume]);

  const seekTo = useCallback((newTime) => {
    const audio = audioRef.current;
    if (audio && duration) {
      audio.currentTime = newTime;
      setCurrentTime(newTime);
    }
  }, [duration]);

  const formatTime = useCallback((timeInSeconds) => {
    if (isNaN(timeInSeconds)) return '0:00';
    
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  const playPause = () => {
    if (!currentTrack?.audioUrl) return;
    
    if (isLoading) return;
    
    setIsPlaying(!isPlaying);
  };

  const toggleLoop = () => {
    const wasPlaying = isPlaying;
    setIsLooping(!isLooping);
    if (wasPlaying) {
      setIsPlaying(true);
    }
  };

  const toggleShuffle = () => {
    const wasPlaying = isPlaying;
    setIsShuffled(!isShuffled);
    if (wasPlaying) {
      setIsPlaying(true);
    }
  };

  const addToFavorites = (trackId) => {
    if (!favorites.includes(trackId)) {
      setFavorites([...favorites, trackId]);
    }
  };

  const removeFromFavorites = (trackId) => {
    setFavorites(favorites.filter(id => id !== trackId));
  };

  const toggleFavorite = (trackId) => {
    if (favorites.includes(trackId)) {
      removeFromFavorites(trackId);
    } else {
      addToFavorites(trackId);
    }
  };

  const isFavorite = (trackId) => favorites.includes(trackId);

  const createPlaylist = (name) => {
    if (!playlists[name]) {
      setPlaylists({
        ...playlists,
        [name]: []
      });
    }
  };

  const deletePlaylist = (name) => {
    const newPlaylists = { ...playlists };
    delete newPlaylists[name];
    setPlaylists(newPlaylists);
  };

  const addToPlaylist = (playlistName, trackId) => {
    if (playlists[playlistName] && !playlists[playlistName].includes(trackId)) {
      setPlaylists({
        ...playlists,
        [playlistName]: [...playlists[playlistName], trackId]
      });
    }
  };

  const playPlaylist = (playlistTrackIds) => {
    if (playlistTrackIds.length > 0) {
      const firstTrackId = playlistTrackIds[0];
      const firstTrackIndex = tracks.findIndex(track => track.id === firstTrackId);
      if (firstTrackIndex !== -1) {
        setCurrentTrackIndex(firstTrackIndex);
        setIsPlaying(true);
      }
    }
  };

  const getPlaylistTracks = (playlistName) => {
    if (!playlists[playlistName]) return [];
    return tracks.filter(track => playlists[playlistName].includes(track.id));
  };

  return {
    currentTrack,
    isPlaying,
    volume,
    isLooping,
    isShuffled,
    favorites,
    playlists,
    isLoading,
    isMuted,
    currentTime,
    duration,
    playPause,
    nextTrack,
    previousTrack,
    setVolume: setVolumeSmooth,
    setCurrentTrackIndex,
    toggleLoop,
    toggleShuffle,
    toggleFavorite,
    isFavorite,
    toggleMute,
    seekTo,
    formatTime,
    createPlaylist,
    deletePlaylist,
    addToPlaylist,
    playPlaylist,
    getPlaylistTracks
  };
};

export default useAudioPlayer;