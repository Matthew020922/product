import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-4 md:py-6 text-center border-b border-gray-700/50">
      <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-sky-500 animated-text-gradient">
        AI Ad Storyboard Generator
      </h1>
      <p className="text-gray-400 mt-2">Create a professional ad concept in seconds.</p>
    </header>
  );
};

export default Header;