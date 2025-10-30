import React from 'react';

const Loader: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center text-center p-8 bg-slate-900/60 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-700/50 max-w-lg mx-auto">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-sky-400"></div>
            <h3 className="mt-6 text-xl font-semibold text-gray-100">Generating Your Storyboard</h3>
            <p className="mt-2 text-gray-400">Adding cinematic flair...</p>
        </div>
    );
};

export default Loader;