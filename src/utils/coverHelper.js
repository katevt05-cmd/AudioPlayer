export const getCoverDirectUrl = (publicUrl) => {
  try {
    if (publicUrl.includes('/d/')) {
      return `https://getfile.dokpub.com/yandex/get/${publicUrl}`;
    }
    return publicUrl;
  } catch (error) {
    console.error('Ошибка получения ссылки на обложку:', error);
    return publicUrl;
  }
};

export const createPlaceholderCover = (title, artist, size = 300) => {
  const text = encodeURIComponent(`${title} - ${artist}`);
  return `https://via.placeholder.com/${size}/1a1a1a/ffffff?text=${text}`;
};

export const checkImageAvailability = async (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
};