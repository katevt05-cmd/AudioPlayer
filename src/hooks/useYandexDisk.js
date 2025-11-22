import { useState, useEffect } from 'react';
import { getDirectDownloadUrl } from '../utils/yandexDisk';

const useYandexDisk = (tracks) => {
  const [processedTracks, setProcessedTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const processTracks = async () => {
      setLoading(true);
      
      const tracksWithUrls = await Promise.all(
        tracks.map(async (track) => {
          if (track.publicUrl && !track.audioUrl) {
            try {
              const directUrl = await getDirectDownloadUrl(track.publicUrl);
              return {
                track,
                audioUrl: directUrl
              };
            } catch (error) {
              console.error(`Ошибка обработки трека ${track.title}:`, error);
              return track;
            }
          }
          return track;
        })
      );
      
      setProcessedTracks(tracksWithUrls);
      setLoading(false);
    };

    processTracks();
  }, [tracks]);

  return { processedTracks, loading };
};

export default useYandexDisk;