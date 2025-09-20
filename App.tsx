import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import PhotoGrid from './components/PhotoGrid';
import Modal from './components/Modal';
import { Folder, Photo } from './types';
import { GoogleGenAI, Modality } from "@google/genai";

const AI_FOLDER_ID = 'ai-generation-folder';

// Mock initial data
const getInitialData = (): Folder[] => {
  const savedData = localStorage.getItem('photoAppData');
  let folders: Folder[] = [];
  if (savedData) {
    folders = JSON.parse(savedData);
  } else {
    folders = [
      {
        id: 'folder-1',
        name: 'Landscapes',
        photos: [],
      },
      {
        id: 'folder-2',
        name: 'Portraits',
        photos: [],
      },
    ];
  }

  // Ensure the AI Generation folder always exists
  if (!folders.find(f => f.id === AI_FOLDER_ID)) {
    folders.unshift({
      id: AI_FOLDER_ID,
      name: 'AI Generation',
      photos: [],
    });
  }
  
  return folders;
};

interface FolderFormProps {
    onSubmit: (name: string) => void;
    onCancel: () => void;
    initialValue?: string;
    submitText?: string;
}

const FolderForm: React.FC<FolderFormProps> = ({ onSubmit, onCancel, initialValue = '', submitText = 'Save' }) => {
    const [name, setName] = useState(initialValue);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onSubmit(name.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-6">
            <label htmlFor="folderName" className="block text-sm font-medium text-gray-300 mb-2">
                Folder Name
            </label>
            <input
                ref={inputRef}
                id="folderName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-700 text-white rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Summer Vacation"
            />
            <div className="flex justify-end space-x-4 mt-6">
                <button type="button" onClick={onCancel} className="py-2 px-4 rounded bg-gray-600 hover:bg-gray-500 transition-colors">
                    Cancel
                </button>
                <button type="submit" className="py-2 px-4 rounded bg-blue-600 hover:bg-blue-500 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed" disabled={!name.trim()}>
                    {submitText}
                </button>
            </div>
        </form>
    );
};

interface EditPanelProps {
    isLoading: boolean;
    draftPhoto: Photo | null;
    onEdit: (prompt: string) => void;
    onDiscard: () => void;
    onSave: () => void;
}

const EditPanel: React.FC<EditPanelProps> = ({ isLoading, draftPhoto, onEdit, onDiscard, onSave }) => {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim()) {
            onEdit(prompt);
        }
    }
    
    return (
        <div className="absolute bottom-0 left-0 right-0 bg-gray-900 bg-opacity-80 p-4">
            {draftPhoto ? (
                <div className="flex items-center justify-center space-x-4">
                     <button onClick={onDiscard} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded">
                        Discard
                    </button>
                    <button onClick={onSave} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded">
                        Save as New Photo
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., make the sky purple"
                        className="flex-grow bg-gray-700 text-white rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={isLoading}
                    />
                    <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded disabled:bg-blue-800 disabled:cursor-not-allowed" disabled={isLoading}>
                        {isLoading ? 'Generating...' : 'Apply Edit'}
                    </button>
                </form>
            )}
        </div>
    );
};

const App: React.FC = () => {
  const [folders, setFolders] = useState<Folder[]>(getInitialData);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(() => {
      const initialFolders = getInitialData();
      return initialFolders.length > 0 ? initialFolders[0].id : null;
  });
  const [viewingPhoto, setViewingPhoto] = useState<Photo | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [draftPhoto, setDraftPhoto] = useState<Photo | null>(null);
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [renamingFolder, setRenamingFolder] = useState<Folder | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    localStorage.setItem('photoAppData', JSON.stringify(folders));
  }, [folders]);

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(prev => !prev);
  };

  const handleGoHome = () => {
    setSelectedFolderId(null);
  };

  const handleAddFolder = (name: string) => {
    const newFolder: Folder = {
      id: `folder-${Date.now()}`,
      name,
      photos: [],
    };
    setFolders(prev => [...prev, newFolder]);
    setSelectedFolderId(newFolder.id);
    setIsAddingFolder(false);
  };

  const handleDeleteFolder = (folderId: string) => {
    if (folderId === AI_FOLDER_ID) {
        alert("The AI Generation folder cannot be deleted.");
        return;
    }
    if (window.confirm('Are you sure you want to delete this folder and all its photos?')) {
        setFolders(prevFolders => {
            const newFolders = prevFolders.filter(f => f.id !== folderId);
            if (selectedFolderId === folderId) {
                setSelectedFolderId(newFolders.length > 0 ? newFolders[0].id : null);
            }
            return newFolders;
        });
    }
  };

  const handleRenameFolder = (folderId: string, newName: string) => {
    if (folderId === AI_FOLDER_ID) {
        alert("The AI Generation folder cannot be renamed.");
        setRenamingFolder(null);
        return;
    }
    setFolders(prev => prev.map(f => f.id === folderId ? { ...f, name: newName } : f));
    setRenamingFolder(null);
  };
  
  const handleSelectFolder = (folderId: string) => {
    setSelectedFolderId(folderId);
  };

  const handleStartRenameFolder = (folder: Folder) => {
    if (folder.id === AI_FOLDER_ID) return;
    setRenamingFolder(folder);
  };

  const handleCancelModals = () => {
    setIsAddingFolder(false);
    setRenamingFolder(null);
  };

  const handleUpload = (folderId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const newPhoto: Photo = {
        id: `photo-${Date.now()}`,
        name: file.name,
        url: e.target?.result as string,
      };
      setFolders(prev => prev.map(f => {
        if (f.id === folderId) {
          return { ...f, photos: [...f.photos, newPhoto] };
        }
        return f;
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = (folderId: string, photoId: string) => {
    setFolders(prev => prev.map(f => {
      if (f.id === folderId) {
        return { ...f, photos: f.photos.filter(p => p.id !== photoId) };
      }
      return f;
    }));
  };

  const handleDownloadPhoto = (photo: Photo) => {
    const link = document.createElement('a');
    link.href = photo.url;
    link.download = photo.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleViewPhoto = (photo: Photo) => {
    setViewingPhoto(photo);
    setDraftPhoto(null);
    setIsEditing(false);
  };

  const selectedFolder = folders.find(f => f.id === selectedFolderId);

  const getPhotoIndex = (photo: Photo | null) => {
    if (!photo || !selectedFolder) return -1;
    return selectedFolder.photos.findIndex(p => p.id === photo.id);
  }

  const handleNextPhoto = () => {
    if (!viewingPhoto || !selectedFolder) return;
    const currentIndex = getPhotoIndex(viewingPhoto);
    if (currentIndex < selectedFolder.photos.length - 1) {
      handleViewPhoto(selectedFolder.photos[currentIndex + 1]);
    }
  };
  
  const handlePreviousPhoto = () => {
    if (!viewingPhoto || !selectedFolder) return;
    const currentIndex = getPhotoIndex(viewingPhoto);
    if (currentIndex > 0) {
      handleViewPhoto(selectedFolder.photos[currentIndex - 1]);
    }
  };

  const handleGenerateAIImage = async (prompt: string) => {
    if (!process.env.API_KEY) {
      alert("API Key not configured.");
      return;
    }
    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
            },
        });

        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;

        const newPhoto: Photo = {
            id: `photo-ai-${Date.now()}`,
            name: `${prompt.substring(0, 30)}.jpg`,
            url: imageUrl,
        };

        setFolders(prev => prev.map(f => {
            if (f.id === AI_FOLDER_ID) {
                return { ...f, photos: [newPhoto, ...f.photos] };
            }
            return f;
        }));
    } catch (error) {
        console.error("Error generating AI image:", error);
        alert("Failed to generate image with AI. See console for details.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleEditWithAI = async (prompt: string) => {
    if (!viewingPhoto || !process.env.API_KEY) {
      alert("API Key not configured or no photo selected.");
      return;
    }
    
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const base64Data = viewingPhoto.url.split(',')[1];
      const mimeType = viewingPhoto.url.match(/data:(.*);base64,/)?.[1] || 'image/jpeg';
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });
      
      const candidate = response.candidates?.[0];
      if (candidate && candidate.content && candidate.content.parts) {
        let imageFound = false;
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            const base64ImageBytes = part.inlineData.data;
            const imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
            const newDraft: Photo = {
              ...viewingPhoto,
              url: imageUrl,
            };
            setDraftPhoto(newDraft);
            imageFound = true;
            break;
          }
        }
        if (!imageFound) {
            console.error("AI response did not contain an image part.", response);
            alert("The AI model did not return an image. Please try a different prompt.");
        }
      } else {
        console.error("AI response blocked or invalid.", response);
        alert("The AI model's response was blocked or invalid. This could be due to safety settings. Please adjust your prompt and try again.");
      }

    } catch (error) {
      console.error("Error editing with AI:", error);
      alert("Failed to edit image with AI. See console for details.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEditedPhoto = () => {
    if (!draftPhoto || !viewingPhoto || !selectedFolderId) return;

    const updatedPhoto: Photo = {
      ...draftPhoto,
      id: `photo-${Date.now()}`,
      name: `edited-${viewingPhoto.name}`,
    };

    setFolders(prev => prev.map(folder => {
      if (folder.id === selectedFolderId) {
        return { ...folder, photos: [...folder.photos, updatedPhoto] };
      }
      return folder;
    }));
    
    setViewingPhoto(null);
    setDraftPhoto(null);
    setIsEditing(false);
  };

  const handleDiscardEditedPhoto = () => {
    setDraftPhoto(null);
  };

  const currentPhotoIndex = getPhotoIndex(viewingPhoto);
  const totalPhotosInFolder = selectedFolder?.photos.length ?? 0;

  const modalTitle = viewingPhoto && totalPhotosInFolder > 0
    ? `${viewingPhoto.name} (${currentPhotoIndex + 1} of ${totalPhotosInFolder})`
    : viewingPhoto?.name || '';
    
  const hasNext = currentPhotoIndex !== -1 && currentPhotoIndex < totalPhotosInFolder - 1;
  const hasPrevious = currentPhotoIndex > 0;

  return (
    <div className="flex h-screen bg-gray-800 text-white">
      <Sidebar 
        folders={folders}
        selectedFolderId={selectedFolderId}
        isCollapsed={isSidebarCollapsed}
        onToggle={handleToggleSidebar}
        onSelectFolder={handleSelectFolder}
        onGoHome={handleGoHome}
        onStartAddFolder={() => setIsAddingFolder(true)}
        onDeleteFolder={handleDeleteFolder}
        onStartRenameFolder={handleStartRenameFolder}
      />
      <main className="flex-1 p-8 overflow-auto">
        <PhotoGrid 
          folder={selectedFolder}
          onUpload={handleUpload}
          onViewPhoto={handleViewPhoto}
          onDeletePhoto={handleDeletePhoto}
          onDownloadPhoto={handleDownloadPhoto}
          onGenerateAIImage={handleGenerateAIImage}
          isGenerating={isGenerating}
        />
      </main>

      {viewingPhoto && (
        <Modal
          title={modalTitle}
          onClose={() => setViewingPhoto(null)}
          fullScreen
          onNext={hasNext ? handleNextPhoto : undefined}
          onPrevious={hasPrevious ? handlePreviousPhoto : undefined}
        >
          <div className="flex items-center justify-center h-full bg-black relative">
            <img 
              src={draftPhoto?.url || viewingPhoto.url} 
              alt={viewingPhoto.name}
              className="max-h-full max-w-full object-contain"
            />
            {isEditing && (
              <EditPanel 
                isLoading={isLoading}
                draftPhoto={draftPhoto}
                onEdit={handleEditWithAI}
                onDiscard={handleDiscardEditedPhoto}
                onSave={handleSaveEditedPhoto}
              />
            )}
            <div className="absolute top-4 right-20 flex space-x-2">
                <button
                    onClick={() => {
                        setIsEditing(!isEditing);
                        setDraftPhoto(null); // Discard draft if cancelling edit mode
                    }}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded"
                >
                    {isEditing ? 'Cancel Edit' : 'Edit with AI'}
                </button>
            </div>
          </div>
        </Modal>
      )}

      {isAddingFolder && (
        <Modal title="Create New Folder" onClose={handleCancelModals}>
          <FolderForm 
            onSubmit={handleAddFolder} 
            onCancel={handleCancelModals} 
            submitText="Create"
          />
        </Modal>
      )}

      {renamingFolder && (
        <Modal title={`Rename "${renamingFolder.name}"`} onClose={handleCancelModals}>
          <FolderForm 
            onSubmit={(newName) => handleRenameFolder(renamingFolder.id, newName)} 
            onCancel={handleCancelModals}
            initialValue={renamingFolder.name}
            submitText="Rename"
          />
        </Modal>
      )}
    </div>
  );
};

export default App;