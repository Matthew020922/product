import React, { useState } from 'react';
import { editImageWithPrompt } from '../services/geminiService';
import { X, Sparkles, Send } from 'lucide-react';

interface ImageEditorModalProps {
  frame: { index: number; image: string };
  onClose: () => void;
  onUpdate: (index: number, newImage: string) => void;
}

const ImageEditorModal: React.FC<ImageEditorModalProps> = ({ frame, onClose, onUpdate }) => {
  const [prompt, setPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEdit = async () => {
    if (!prompt.trim()) return;
    setIsEditing(true);
    setError(null);
    try {
      const newImage = await editImageWithPrompt(frame.image, prompt);
      onUpdate(frame.index, newImage);
      onClose();
    } catch (err) {
      setError('Failed to edit image. Please try again.');
      console.error(err);
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg relative animate-modal-in" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-100 flex items-center"><Sparkles className="mr-2 text-yellow-400" /> Edit Frame</h2>
                <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition">
                    <X size={24} />
                </button>
            </div>
          
            <div className="aspect-video rounded-md overflow-hidden bg-gray-900 mb-4">
              <img src={`data:image/png;base64,${frame.image}`} alt={`Editing frame ${frame.index + 1}`} className="w-full h-full object-contain" />
            </div>

            <div className="relative">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., 'Add a retro filter' or 'Make it night time'"
                    disabled={isEditing}
                    className="w-full bg-gray-900 border border-gray-600 rounded-full py-3 pl-4 pr-12 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
                />
                <button
                    onClick={handleEdit}
                    disabled={isEditing || !prompt.trim()}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-sky-600 text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-sky-500 transition-colors"
                >
                    {isEditing ? (
                        <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                    ) : (
                        <Send size={20} />
                    )}
                </button>
            </div>
            {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default ImageEditorModal;