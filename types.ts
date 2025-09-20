
export interface Photo {
  id: string;
  name: string;
  url: string; // base64 data URL
}

export interface Folder {
  id: string;
  name: string;
  photos: Photo[];
}
