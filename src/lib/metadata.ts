export async function getAudioMetadata(file: File): Promise<{ title: string; artist: string }> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);
    
    audio.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(url);
      
      // Try to get metadata from the file name if no tags are available
      const fileName = file.name.replace(/\.[^/.]+$/, "");
      let title = fileName;
      let artist = 'Unknown Artist';

      // Check for common patterns in file names (artist - title)
      const match = fileName.match(/^(.*?)\s*[-–]\s*(.*)$/);
      if (match) {
        artist = match[1].trim();
        title = match[2].trim();
      }

      resolve({ title, artist });
    });

    audio.src = url;
  });
}