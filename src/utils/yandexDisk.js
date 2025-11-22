export const getDirectDownloadUrl = async (publicUrl) => {
  try {
    if (publicUrl.includes('/d/')) {
      const directUrl = publicUrl.replace('/d/', '/i/') + '?format=json';
      const response = await fetch(directUrl);
      const data = await response.json();
      
      if (data && data.file) {
        return data.file;
      }
    }

    return publicUrl.replace('/d/', '/get/') + '?download=1';
    
  } catch (error) {
    console.error('Ошибка получения прямой ссылки:', error);
    return publicUrl;
  }
};

export const getFileInfo = async (publicUrl) => {
  try {
    const apiUrl = `https://cloud-api.yandex.net/v1/disk/public/resources?public_key=${encodeURIComponent(publicUrl)}`;
    const response = await fetch(apiUrl);
    return await response.json();
  } catch (error) {
    console.error('Ошибка получения информации о файле:', error);
    return null;
  }
};