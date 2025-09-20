import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { XIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface ModalProps {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
  fullScreen?: boolean;
  onNext?: () => void;
  onPrevious?: () => void;
}

const Modal: React.FC<ModalProps> = ({ children, onClose, title, fullScreen = false, onNext, onPrevious }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      if (fullScreen) {
        if (e.key === 'ArrowRight' && onNext) {
          onNext();
        }
        if (e.key === 'ArrowLeft' && onPrevious) {
          onPrevious();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrevious, fullScreen]);

  const modalContent = (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className={`bg-gray-800 rounded-lg shadow-2xl flex flex-col ${fullScreen ? 'w-full h-full' : 'max-w-md w-full'}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white truncate pr-4">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors flex-shrink-0">
            <XIcon className="w-6 h-6" />
          </button>
        </header>
        <div className="flex-1 overflow-auto relative">
          {children}
          {fullScreen && onPrevious && (
            <button
              onClick={(e) => { e.stopPropagation(); onPrevious(); }}
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-2 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-75 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Previous photo"
            >
              <ChevronLeftIcon className="w-6 h-6 md:w-8 md:h-8" />
            </button>
          )}
          {fullScreen && onNext && (
            <button
              onClick={(e) => { e.stopPropagation(); onNext(); }}
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-2 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-75 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Next photo"
            >
              <ChevronRightIcon className="w-6 h-6 md:w-8 md:h-8" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default Modal;
