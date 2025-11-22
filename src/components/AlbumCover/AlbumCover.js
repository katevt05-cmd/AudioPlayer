import React, { useState, useEffect } from 'react';
import { Music } from 'lucide-react';
import { checkImageAvailability, createPlaceholderCover } from '../../utils/coverHelper';

const AlbumCover = ({ coverUrl, title, artist, size = 200 }) => {
  const [imageUrl, setImageUrl] = useState(coverUrl);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const validateImage = async () => {
      if (!coverUrl) {
        setImageUrl(createPlaceholderCover(title, artist, size));
        setHasError(true);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setHasError(false);

      try {
        const isAvailable = await checkImageAvailability(coverUrl);
        if (isAvailable) {
          setImageUrl(coverUrl);
          setHasError(false);
        } else {
          throw new Error('Image not available');
        }
      } catch (error) {
        console.error('Error loading cover:', error);
        setImageUrl(createPlaceholderCover(title, artist, size));
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };

    validateImage();
  }, [coverUrl, title, artist, size]);

  if (isLoading) {
    return (
      <div 
        className="album-cover-loading"
        style={{ width: size, height: size }}
      >
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!hasError && imageUrl) {
    return (
      <img 
        src={imageUrl} 
        alt={`Обложка ${title}`}
        className="album-cover"
        style={{ width: size, height: size }}
        onError={() => {
          setImageUrl(createPlaceholderCover(title, artist, size));
          setHasError(true);
        }}
      />
    );
  }

  return (
    <div 
      className="album-cover-placeholder"
      style={{ width: size, height: size }}
    >
      <Music size={size / 3} />
      <span>{title}</span>
      {artist && <span className="artist-name">{artist}</span>}
    </div>
  );
};

export default AlbumCover;