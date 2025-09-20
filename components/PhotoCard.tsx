
import React from 'react';
import { Photo } from '../types';
import { DownloadIcon, TrashIcon, EyeIcon } from './Icons';

interface PhotoCardProps {
  photo: Photo;
  onView: () => void;
  onDelete: () => void;
  onDownload: () => void;
}

const PhotoCard: React.FC<PhotoCardProps> = ({ photo, onView, onDelete, onDownload }) => {
  return (
    <div className="group relative aspect-square bg-gray-800 rounded-lg overflow-hidden shadow-lg">
      <img
        src={photo.url}
        alt={photo.name}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex flex-col justify-between p-3">
        <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onDownload(); }}
            className="p-2 bg-gray-800 bg-opacity-70 rounded-full text-white hover:bg-blue-600 transition-colors"
            aria-label="Download photo"
          >
            <DownloadIcon className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-2 bg-gray-800 bg-opacity-70 rounded-full text-white hover:bg-red-600 transition-colors"
            aria-label="Delete photo"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
        
        <div className="text-white">
          <p className="font-bold text-sm truncate opacity-0 group-hover:opacity-100 transition-opacity duration-300">{photo.name}</p>
        </div>
      </div>
       <button 
        onClick={onView}
        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        aria-label="View photo"
        >
          <div className="p-4 bg-gray-800 bg-opacity-70 rounded-full text-white">
            <EyeIcon className="w-8 h-8"/>
          </div>
       </button>
    </div>
  );
};

export default PhotoCard;
