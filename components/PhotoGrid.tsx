import React, { useRef, useState } from 'react';
import { Folder, Photo } from '../types';
import PhotoCard from './PhotoCard';
import { UploadIcon, PhotoIcon, FolderIcon, SparklesIcon } from './Icons';

interface PhotoGridProps {
  folder: Folder | null;
  onUpload: (folderId: string, file: File) => void;
  onViewPhoto: (photo: Photo) => void;
  onDeletePhoto: (folderId: string, photoId: string) => void;
  onDownloadPhoto: (photo: Photo) => void;
  onGenerateAIImage: (prompt: string) => void;
  isGenerating: boolean;
}

const AI_FOLDER_ID = 'ai-generation-folder';

const AIGenerationPanel: React.FC<{onGenerate: (prompt: string) => void; isGenerating: boolean;}> = ({ onGenerate, isGenerating }) => {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim() && !isGenerating) {
            onGenerate(prompt.trim());
            setPrompt('');
        }
    };

    return (
        <div className="bg-gray-700 p-4 rounded-lg mb-6">
             <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-grow flex items-center bg-gray-800 rounded-lg px-3">
                    <SparklesIcon className="w-5 h-5 text-yellow-400 mr-2 flex-shrink-0"/>
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="A majestic lion in a spacesuit, detailed, 4k"
                        className="w-full bg-transparent text-white p-2 focus:outline-none"
                        disabled={isGenerating}
                    />
                </div>
                <button 
                    type="submit" 
                    className="flex items-center justify-center bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2 px-6 rounded-lg transition-colors disabled:bg-purple-800 disabled:cursor-not-allowed" 
                    disabled={isGenerating || !prompt.trim()}
                >
                    {isGenerating ? 'Generating...' : 'Generate'}
                </button>
            </form>
        </div>
    );
};

const PhotoGrid: React.FC<PhotoGridProps> = ({ folder, onUpload, onViewPhoto, onDeletePhoto, onDownloadPhoto, onGenerateAIImage, isGenerating }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0] && folder) {
      onUpload(folder.id, event.target.files[0]);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  if (!folder) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <FolderIcon className="w-24 h-24 mb-4" />
        <h2 className="text-2xl font-semibold">Select a folder to view photos</h2>
        <p>Or create a new one to get started.</p>
      </div>
    );
  }

  const isAIFolder = folder.id === AI_FOLDER_ID;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white flex items-center">
            {isAIFolder && <SparklesIcon className="w-8 h-8 mr-3 text-yellow-400"/>}
            {folder.name}
        </h2>
        {!isAIFolder && (
            <>
                <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
                />
                <button
                onClick={triggerFileUpload}
                className="flex items-center bg-green-600 hover:bg-green-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                <UploadIcon className="w-5 h-5 mr-2" />
                Upload Photo
                </button>
            </>
        )}
      </div>

      {isAIFolder && <AIGenerationPanel onGenerate={onGenerateAIImage} isGenerating={isGenerating} />}

      {folder.photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed border-gray-700 rounded-lg text-gray-500">
          <PhotoIcon className="w-24 h-24 mb-4" />
          <h3 className="text-xl font-semibold">This folder is empty</h3>
          <p>{isAIFolder ? 'Use the generator above to create your first image.' : 'Click "Upload Photo" to add your first image.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {folder.photos.map(photo => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              onView={() => onViewPhoto(photo)}
              onDelete={() => onDeletePhoto(folder.id, photo.id)}
              onDownload={() => onDownloadPhoto(photo)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PhotoGrid;