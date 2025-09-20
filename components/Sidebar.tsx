import React from 'react';
import { Folder } from '../types';
import { FolderIcon, FolderPlusIcon, TrashIcon, PencilIcon, ChevronDoubleLeftIcon, SparklesIcon } from './Icons';

interface SidebarProps {
  folders: Folder[];
  selectedFolderId: string | null;
  isCollapsed: boolean;
  onToggle: () => void;
  onSelectFolder: (id: string) => void;
  onGoHome: () => void;
  onStartAddFolder: () => void;
  onDeleteFolder: (id: string) => void;
  onStartRenameFolder: (folder: Folder) => void;
}

const AI_FOLDER_ID = 'ai-generation-folder';

const Sidebar: React.FC<SidebarProps> = ({ 
    folders, 
    selectedFolderId, 
    isCollapsed,
    onToggle,
    onSelectFolder, 
    onGoHome, 
    onStartAddFolder, 
    onDeleteFolder, 
    onStartRenameFolder 
}) => {

  return (
    <aside className={`bg-gray-900 text-white flex flex-col p-4 space-y-4 flex-shrink-0 transition-all duration-300 ${isCollapsed ? 'w-20 items-center' : 'w-72'}`}>
      <div className={`flex items-center w-full ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && (
            <h1 className="text-2xl font-bold">
                <button 
                    onClick={onGoHome} 
                    className="hover:text-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 rounded"
                    aria-label="Return to folder selection"
                >
                    PhotoAI
                </button>
            </h1>
        )}
        <button
          onClick={onToggle}
          className="p-2 rounded-full hover:bg-gray-700 transition-colors"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronDoubleLeftIcon className={`w-6 h-6 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <button
        onClick={onStartAddFolder}
        className={`flex items-center p-2 rounded-lg transition-colors w-full ${isCollapsed ? 'justify-center hover:bg-gray-800' : 'bg-green-600 hover:bg-green-500 justify-start'}`}
        aria-label="Add new folder"
        >
        <FolderPlusIcon className="w-6 h-6 flex-shrink-0" />
        {!isCollapsed && <span className="ml-2 font-semibold">New Album</span>}
      </button>

      <nav className="flex-1 overflow-y-auto w-full">
        <ul className="space-y-1">
          {folders.map(folder => {
            const isAIFolder = folder.id === AI_FOLDER_ID;
            return (
                <li key={folder.id} className="group">
                <div
                    className={`flex items-center p-2 rounded-lg cursor-pointer transition-colors ${isCollapsed ? 'justify-center' : ''} ${selectedFolderId === folder.id ? 'bg-blue-600' : 'hover:bg-gray-800'}`}
                    onClick={() => onSelectFolder(folder.id)}
                    title={isCollapsed ? folder.name : undefined}
                >
                    {isAIFolder ? <SparklesIcon className="w-5 h-5 flex-shrink-0" /> : <FolderIcon className="w-5 h-5 flex-shrink-0" />}
                    {!isCollapsed && <span className="truncate ml-3 flex-1">{folder.name}</span>}
                    {!isCollapsed && !isAIFolder && (
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={(e) => {e.stopPropagation(); onStartRenameFolder(folder);}} className="p-1 hover:bg-gray-700 rounded-full"><PencilIcon className="w-4 h-4" /></button>
                        <button onClick={(e) => {e.stopPropagation(); onDeleteFolder(folder.id);}} className="p-1 hover:bg-gray-700 rounded-full"><TrashIcon className="w-4 h-4" /></button>
                    </div>
                    )}
                </div>
                </li>
            )
          })}
        </ul>
      </nav>
      {!isCollapsed && (
          <div className="text-xs text-gray-500">
            <p>Built with Gemini</p>
          </div>
      )}
    </aside>
  );
};

export default Sidebar;