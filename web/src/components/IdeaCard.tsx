'use client';

import { Idea } from '@/types';
import { categoryColors, detectCategories } from '@/utils/categories';

interface IdeaCardProps {
  idea: Idea;
  onClick: () => void;
  isDark: boolean;
}

export default function IdeaCard({ idea, onClick, isDark }: IdeaCardProps) {
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Use newsletter_number from data, or extract from title
  const issueNumber = idea.newsletter_number || (() => {
    const match = idea.title.match(/#(\d+)/);
    return match ? match[1] : null;
  })();

  // Clean up title - remove common prefixes
  const cleanTitle = idea.title
    .replace(/^(Startup Ideas|Business Ideas)\s*#\d+:\s*/i, '')
    .replace(/^[🔥💡🚀⚡🎯💰🌟🎨🛠️🏠🍔💪🧠🎮📱💻🌐🔐📊🎵📸🛒✈️🏋️🍕☕🎬📚🔬💊🚗🏢👔🎓💸🤖🎪🌿🎭🏆👶🐕🌍⏰🔋🧪🎁🏥🌮🍷🎤📝🔌🛡️💎🌈🎵🏡💼🎬🌸⭐🎲🧘🍿🔊📈🎸🌙💝🎈🦷👗🎻📮🎧💐🌺🏖️🎀🧩🖼️🎹🍩🎪🧸💄🎭📻🧬🛸🪴🫖🧁🎡🪐🧿🪷🌻😴📵]\s*/, '');

  const categories = detectCategories(idea);

  return (
    <article
      onClick={onClick}
      className={`group cursor-pointer flex flex-col h-full p-6 border-4 transition-all duration-200
        ${isDark
          ? 'bg-[#171717] border-gray-600 shadow-[5px_5px_0px_0px_rgba(251,191,36,1)] hover:shadow-[2px_2px_0px_0px_rgba(251,191,36,1)]'
          : 'bg-white border-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'}
        hover:translate-x-[2px] hover:translate-y-[2px]`}
    >
      <div className="mb-4">
        {/* Category Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {categories.map((cat) => {
            const colors = categoryColors[cat] || categoryColors['Tech'];
            return (
              <span
                key={cat}
                className={`px-2 py-1 text-xs font-bold uppercase border
                  ${isDark
                    ? `${colors.dark} ${colors.darkText} border-${cat.toLowerCase()}-500`
                    : `${colors.light} ${colors.text} border-black`}`}
              >
                {cat}
              </span>
            );
          })}
        </div>

        {/* Title */}
        <h3
          className={`text-2xl font-bold mb-2 leading-tight transition-colors group-hover:text-[#FBBF24]
            ${isDark ? 'text-white' : 'text-black'}`}
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {cleanTitle}
        </h3>

        {/* Issue number, domain, and date */}
        <div className={`text-sm font-mono border-b-2 pb-2 mb-4
          ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
            {issueNumber && `#${issueNumber} • `}
            {formatDate(idea.date) || 'Unknown date'}
          </p>
          {idea.domain && (
            <p className="text-[#FBBF24] text-xs mt-1">{idea.domain}</p>
          )}
        </div>

        {/* Idea summary */}
        {idea.idea && (
          <p className={`text-sm mb-4 line-clamp-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            {idea.idea}
          </p>
        )}
      </div>

      {/* Problem preview box */}
      {idea.problem && (
        <div className={`mt-auto p-4 border-2 relative overflow-hidden
          ${isDark ? 'bg-gray-800 border-gray-600' : 'bg-gray-50 border-black'}`}>
          <div className="absolute top-0 right-0 bg-[#FBBF24] text-black text-[10px] font-bold px-2 py-0.5 border-l-2 border-b-2 border-black">
            THE PROBLEM
          </div>
          <p className={`text-xs italic pt-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            <span className="font-bold not-italic text-red-500 mr-1">/Opportunity?</span>
            {idea.problem.substring(0, 120)}...
          </p>
        </div>
      )}
    </article>
  );
}
