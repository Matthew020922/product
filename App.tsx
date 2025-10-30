import React, { useState, useCallback, useEffect } from 'react';
import { generateStoryboardScript, generateStoryboardFrame, analyzeImageForAdStyles, generateStyleImage } from './services/geminiService';
import { StoryboardScript, AdStyleSuggestion } from './types';
import { PRESET_STYLES } from './presets';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import Loader from './components/Loader';
import ImageEditorModal from './components/ImageEditorModal';
import { Wand2, AlertTriangle, Download, Film, Sparkles, RefreshCw, X, Undo2 } from 'lucide-react';

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      mimeType: file.type,
      data: await base64EncodedDataPromise,
    };
};

type DisplayableAdStyleSuggestion = AdStyleSuggestion & { imageUrl: string };

interface ResultsDisplayProps {
  script: StoryboardScript;
  frames: string[];
  onEditClick: (index: number) => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ script, frames, onEditClick }) => {
    return (
        <div className="w-full max-w-7xl mx-auto space-y-8">
            <div className="text-center p-6 bg-gray-900/60 backdrop-blur-sm border border-gray-700/50 rounded-lg animate-fade-in" style={{ animationDelay: '0s' }}>
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-sky-500">{script.title}</h2>
                <p className="mt-2 text-gray-300 max-w-3xl mx-auto">{script.script_summary}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {frames.map((frame, index) => (
                    <div 
                        key={index} 
                        className="relative group aspect-video bg-gray-800 rounded-lg overflow-hidden shadow-lg animate-fade-in"
                        style={{ animationDelay: `${(index + 1) * 150}ms` }}
                    >
                        <img src={`data:image/png;base64,${frame}`} alt={`Storyboard frame ${index + 1}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center">
                            <button 
                                onClick={() => onEditClick(index)}
                                className="opacity-0 group-hover:opacity-100 transform group-hover:translate-y-0 translate-y-4 transition-all duration-300 bg-sky-600 text-white px-4 py-2 rounded-full font-semibold flex items-center gap-2 hover:bg-sky-500"
                            >
                                <Wand2 size={18} /> Edit
                            </button>
                        </div>
                        <div className="absolute top-3 left-3 bg-black/60 text-white text-xs font-bold px-2.5 py-1.5 rounded-full">
                            Scene {index + 1}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const App: React.FC = () => {
  const [step, setStep] = useState<'creation' | 'generating' | 'results'>('creation');
  const [uploaderKey, setUploaderKey] = useState(0);
  const [subjectImage, setSubjectImage] = useState<File | null>(null);
  const [userIdea, setUserIdea] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [script, setScript] = useState<StoryboardScript | null>(null);
  const [frames, setFrames] = useState<string[]>([]);
  const [editingFrame, setEditingFrame] = useState<{index: number; image: string} | null>(null);
  
  const [presetStyles, setPresetStyles] = useState<DisplayableAdStyleSuggestion[]>([]);
  const [aiStyles, setAiStyles] = useState<DisplayableAdStyleSuggestion[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<DisplayableAdStyleSuggestion | null>(null);

  const [isLoadingStyles, setIsLoadingStyles] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [compiledImageUrl, setCompiledImageUrl] = useState<string | null>(null);

  const resetState = () => {
    setStep('creation');
    setSubjectImage(null);
    setUserIdea('');
    setError(null);
    setScript(null);
    setFrames([]);
    setEditingFrame(null);
    setAiStyles([]);
    setSelectedStyle(null);
    setIsCompiling(false);
    setCompiledImageUrl(null);
    setUploaderKey(prev => prev + 1);
  };

  const loadPresetStyles = useCallback(async () => {
    if (presetStyles.length > 0) return;
    setIsLoadingStyles(true);
    setError(null);
    try {
        const styleImagePromises = PRESET_STYLES.map(preset => 
            generateStyleImage(preset.style, preset.keywords)
        );

        const generatedImages = await Promise.all(styleImagePromises);

        const displaySuggestions = PRESET_STYLES.map((preset, index) => ({
            style: preset.style,
            keywords: preset.keywords,
            imageUrl: `data:image/png;base64,${generatedImages[index]}`,
        }));
        setPresetStyles(displaySuggestions);
    } catch (err) {
        console.error("Failed to load preset styles:", err);
        setError("Could not load preset styles. Please try refreshing.");
    } finally {
        setIsLoadingStyles(false);
    }
  }, [presetStyles.length]);

  useEffect(() => {
    loadPresetStyles();
  }, [loadPresetStyles]);

  const handleImageUpload = useCallback(async (file: File | null) => {
    if (file) {
      setSubjectImage(file);
      setScript(null);
      setFrames([]);
      setCompiledImageUrl(null);
      setAiStyles([]);
      setError(null);
    } else {
      setSubjectImage(null);
      setAiStyles([]);
    }
  }, []);

  const handleGenerateAIStyles = useCallback(async () => {
    if (!subjectImage) return;

    setIsLoadingStyles(true);
    setError(null);
    setAiStyles([]);
    setSelectedStyle(null);
    try {
        const imagePart = await fileToGenerativePart(subjectImage);
        const presetNames = PRESET_STYLES.map(p => p.style);
        const suggestionsJson = await analyzeImageForAdStyles(imagePart, presetNames);
        const parsedSuggestions = JSON.parse(suggestionsJson) as AdStyleSuggestion[];
        
        const styleImagePromises = parsedSuggestions.map(suggestion => 
            generateStyleImage(suggestion.style, suggestion.keywords)
        );

        const generatedImages = await Promise.all(styleImagePromises);

        const displaySuggestions = parsedSuggestions.map((suggestion, index) => ({
            ...suggestion,
            imageUrl: `data:image/png;base64,${generatedImages[index]}`,
        }));
        setAiStyles(displaySuggestions);
    } catch (err) {
        console.error("Failed to get AI style suggestions:", err);
        setError("Could not generate new styles for the image. Please try again.");
    } finally {
        setIsLoadingStyles(false);
    }
  }, [subjectImage]);


  const handleGenerate = async () => {
    if (!subjectImage || !userIdea.trim()) {
      setError('Please upload an image and provide an idea or select a style.');
      return;
    }
    setStep('generating');
    setError(null);
    setScript(null);
    setFrames([]);
    setCompiledImageUrl(null);

    try {
      const imagePart = await fileToGenerativePart(subjectImage);
      const scriptJson = await generateStoryboardScript(userIdea, imagePart);
      const parsedScript = JSON.parse(scriptJson) as StoryboardScript;
      setScript(parsedScript);

      const framePromises = parsedScript.frames.map(frame => 
        generateStoryboardFrame(frame.prompt, imagePart, userIdea)
      );
      
      const generatedFrames = await Promise.all(framePromises);
      setFrames(generatedFrames);
      setStep('results');

    } catch (err) {
      console.error(err);
      setError(`An error occurred during generation: ${(err as Error).message}. Please try again.`);
      setStep('creation'); 
    }
  };

  const handleUpdateFrame = (index: number, newImage: string) => {
    setFrames(currentFrames => {
        const updatedFrames = [...currentFrames];
        updatedFrames[index] = newImage;
        return updatedFrames;
    });
    setCompiledImageUrl(null);
  };
  
  const handleCompileStoryboard = async () => {
    if (frames.length !== 4) return;
    setIsCompiling(true);

    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get canvas context');

        const imagePromises = frames.map(frameData => new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.src = `data:image/png;base64,${frameData}`;
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Image could not be loaded for canvas compilation.'));
        }));

        const loadedImages = await Promise.all(imagePromises);

        const quadrantWidth = 1280;
        const quadrantHeight = 720;
        const finalAspectRatio = quadrantWidth / quadrantHeight;

        canvas.width = quadrantWidth * 2;
        canvas.height = quadrantHeight * 2;
        
        loadedImages.forEach((img, i) => {
            const imgAspectRatio = img.width / img.height;
            let sx, sy, sWidth, sHeight;

            if (imgAspectRatio > finalAspectRatio) {
                sHeight = img.height;
                sWidth = sHeight * finalAspectRatio;
                sx = (img.width - sWidth) / 2;
                sy = 0;
            } else {
                sWidth = img.width;
                sHeight = sWidth / finalAspectRatio;
                sx = 0;
                sy = (img.height - sHeight) / 2;
            }

            const dx = (i % 2) * quadrantWidth;
            const dy = Math.floor(i / 2) * quadrantHeight;

            ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, quadrantWidth, quadrantHeight);
        });

        setCompiledImageUrl(canvas.toDataURL('image/png'));
    } catch(err) {
        console.error("Failed to compile storyboard", err);
        setError("An error occurred while compiling the storyboard.");
    } finally {
        setIsCompiling(false);
    }
  };
  
  const handleDownload = () => {
    if (!compiledImageUrl) return;
    const link = document.createElement('a');
    link.href = compiledImageUrl;
    link.download = 'ai_storyboard.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const stylesToDisplay = aiStyles.length > 0 ? aiStyles : presetStyles;

  return (
    <div className="min-h-screen text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {step === 'creation' && (
            <div className="animate-fade-in mt-12">
              <div className="max-w-4xl mx-auto space-y-6 bg-gray-900/50 backdrop-blur-sm p-6 md:p-8 rounded-2xl shadow-2xl border border-gray-700/50">
                  <div className="flex flex-col md:flex-row gap-6 items-stretch">
                      <div className="md:w-1/2 flex-shrink-0">
                          <ImageUploader key={uploaderKey} onImageUpload={handleImageUpload} />
                      </div>
                      <div className="md:w-1/2 flex flex-col">
                          <label htmlFor="idea-input" className="block text-sm font-medium text-gray-300 mb-2">
                            Your Idea
                          </label>
                          <textarea
                            id="idea-input"
                            value={userIdea}
                            onChange={(e) => setUserIdea(e.target.value)}
                            placeholder="Describe your vision... e.g., 'A high-energy, fast-paced ad showing the product in an urban environment at night, with neon lights reflecting off the surface.'"
                            className="flex-grow w-full bg-gray-900/70 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                            rows={8}
                          />
                      </div>
                  </div>

                  {subjectImage && (
                    <div className="pt-4 space-y-4 animate-fade-in">
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                        <Sparkles size={16} className="mr-2 text-yellow-400" />
                        Select a Style Template (or use your own idea)
                      </label>
                      {isLoadingStyles && presetStyles.length === 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                          {Array.from({ length: 10 }).map((_, i) => (
                            <div key={i} className="aspect-video bg-gray-700/50 rounded-lg animate-pulse"></div>
                          ))}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                          {stylesToDisplay.map((suggestion) => (
                            <button
                              key={suggestion.style}
                              onClick={() => {
                                setSelectedStyle(suggestion);
                                setUserIdea(suggestion.keywords);
                              }}
                              className={`relative aspect-video rounded-lg overflow-hidden group focus:outline-none ring-2 ${selectedStyle?.style === suggestion.style ? 'ring-sky-500' : 'ring-transparent'} hover:ring-sky-500/70 transition-all duration-300`}
                            >
                              <img src={suggestion.imageUrl} alt={suggestion.style} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                              <h3 className="absolute bottom-2 left-3 text-white font-bold text-sm text-left">{suggestion.style}</h3>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                        {subjectImage && (
                          <button 
                            onClick={handleGenerateAIStyles}
                            disabled={isLoadingStyles}
                            className="flex items-center justify-center gap-2 text-sm bg-gray-700 text-gray-300 font-semibold py-2 px-4 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all w-full sm:w-auto"
                          >
                              <RefreshCw size={14} className={isLoadingStyles && aiStyles.length === 0 ? 'animate-spin' : ''}/>
                              Suggest New Styles
                          </button>
                        )}
                        <button
                            onClick={handleGenerate}
                            disabled={!userIdea.trim() || !subjectImage || isLoadingStyles}
                            className="flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-teal-500 text-white font-bold py-3 px-8 rounded-lg hover:from-sky-500 hover:to-teal-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 w-full sm:w-auto"
                        >
                          <Wand2 size={18} />
                          Generate Storyboard
                        </button>
                    </div>
              </div>
            </div>
        )}
        
        <div className="mt-12">
            {step === 'generating' && <Loader />}

            {error && (step === 'creation' || step === 'results') && (
                <div className="max-w-2xl mx-auto flex items-center gap-4 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg animate-fade-in">
                    <AlertTriangle/>
                    <p>{error}</p>
                </div>
            )}

            {step === 'results' && script && frames.length > 0 && (
              <>
                <ResultsDisplay 
                  script={script} 
                  frames={frames}
                  onEditClick={(index) => setEditingFrame({ index, image: frames[index] })}
                />

                {compiledImageUrl ? (
                    <div className="mt-10 text-center animate-fade-in">
                        <h3 className="text-2xl font-bold mb-4 text-gray-100">Your Final Storyboard</h3>
                        <div className="max-w-4xl mx-auto p-1 bg-gradient-to-r from-teal-500 to-sky-600 rounded-lg shadow-2xl shadow-sky-900/50">
                            <img src={compiledImageUrl} alt="Compiled Storyboard" className="rounded-md w-full" />
                        </div>
                        <div className="mt-8 flex items-center justify-center gap-4">
                            <button onClick={resetState} className="flex items-center mx-auto justify-center gap-2 bg-gray-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-600 transition-all duration-300 transform hover:scale-105">
                                <Undo2 size={20} />
                                <span>Start Over</span>
                            </button>
                            <button onClick={handleDownload} className="flex items-center mx-auto justify-center gap-2 bg-gradient-to-r from-teal-500 to-sky-600 text-white font-bold py-3 px-6 rounded-lg hover:from-teal-400 hover:to-sky-500 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-sky-500/30">
                                <Download size={20} />
                                <span>Download Image</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="mt-10 flex items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '800ms' }}>
                        <button
                            onClick={handleCompileStoryboard}
                            disabled={isCompiling}
                            className="flex items-center justify-center gap-2 bg-gray-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                        >
                            {isCompiling ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                                    <span>Compiling...</span>
                                </>
                            ) : (
                                <>
                                    <Film size={20} />
                                    <span>Compile Storyboard</span>
                                </>
                            )}
                        </button>
                        <button onClick={resetState} className="flex items-center justify-center gap-2 text-sm bg-red-800/80 text-white font-semibold py-3 px-5 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-all">
                          <Undo2 size={18} />
                          Start Over
                        </button>
                    </div>
                )}
              </>
            )}
        </div>

        {editingFrame && (
            <ImageEditorModal 
                frame={editingFrame}
                onClose={() => setEditingFrame(null)}
                onUpdate={handleUpdateFrame}
            />
        )}
      </main>
    </div>
  );
};

export default App;