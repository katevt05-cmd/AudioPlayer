export const validateAudioUrl = async (url) => {
  return new Promise((resolve) => {
    const audio = new Audio();
    let timeoutId;

    const cleanup = () => {
      audio.removeEventListener('canplaythrough', success);
      audio.removeEventListener('error', error);
      clearTimeout(timeoutId);
    };

    const success = () => {
      cleanup();
      resolve({ valid: true, duration: audio.duration });
    };

    const error = () => {
      cleanup();
      resolve({ valid: false, error: 'Не удалось загрузить аудио' });
    };

    audio.addEventListener('canplaythrough', success);
    audio.addEventListener('error', error);


    timeoutId = setTimeout(() => {
      cleanup();
      resolve({ valid: false, error: 'Таймаут загрузки' });
    }, 10000);

    audio.src = url;
    audio.load();
  });
};

export const validateAllTracks = async (tracks) => {
  const results = [];
  
  for (const track of tracks) {
    console.log(`Проверка трека: ${track.title}`);
    const result = await validateAudioUrl(track.audioUrl);
    results.push({
      track: track.title,
      valid: result.valid,
      error: result.error,
      duration: result.duration
    });
  }
  
  return results;
};