import React from 'react';

interface SeoScoreBadgeProps {
  score: number;
}

const SeoScoreBadge: React.FC<SeoScoreBadgeProps> = ({ score }) => {
  const getScoreColor = () => {
    if (score >= 85) return 'text-green-500 border-green-500';
    if (score >= 50) return 'text-yellow-500 border-yellow-500';
    return 'text-red-500 border-red-500';
  };

  return (
    <div className={`relative w-32 h-32 rounded-full border-4 ${getScoreColor()} flex items-center justify-center bg-white`}>
      <span className="text-4xl font-bold">{score}</span>
      <span className="absolute bottom-6 text-sm font-medium text-slate-500">/ 100</span>
    </div>
  );
};

export default SeoScoreBadge;