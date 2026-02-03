'use client';

import { Idea } from '@/types';
import { useEffect } from 'react';

interface IdeaModalProps {
  idea: Idea;
  onClose: () => void;
  isDark: boolean;
}

export default function IdeaModal({ idea, onClose, isDark }: IdeaModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Unknown date';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto border-4
          ${isDark
            ? 'bg-[#171717] border-gray-600 shadow-[8px_8px_0px_0px_rgba(251,191,36,1)]'
            : 'bg-white border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`sticky top-0 z-10 flex items-start justify-between p-6 border-b-4
          ${isDark ? 'bg-[#171717] border-gray-600' : 'bg-white border-black'}`}>
          <div className="pr-12">
            <div className="flex items-center gap-3 mb-2">
              {idea.newsletter_number && (
                <span className="px-3 py-1 bg-[#FBBF24] text-black font-bold text-sm border-2 border-black">
                  #{idea.newsletter_number}
                </span>
              )}
              <span className={`text-sm font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {formatDate(idea.date)}
              </span>
            </div>
            <h2
              className={`text-2xl md:text-3xl font-bold leading-tight ${isDark ? 'text-white' : 'text-black'}`}
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {idea.title}
            </h2>
            {idea.domain && (
              <p className="text-[#FBBF24] mt-2 font-mono">{idea.domain}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 p-2 border-2 transition-all
              ${isDark
                ? 'border-white bg-black text-white hover:bg-gray-800'
                : 'border-black bg-white text-black hover:bg-gray-100'}
              shadow-[2px_2px_0px_0px_${isDark ? 'rgba(255,255,255,1)' : 'rgba(0,0,0,1)'}]
              active:shadow-none active:translate-x-[2px] active:translate-y-[2px]`}
          >
            <span className="material-icons">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {idea.problem && (
            <Section
              icon="search"
              title="The Problem"
              content={idea.problem}
              accentColor="text-red-500"
              bgColor={isDark ? 'bg-red-900/20' : 'bg-red-50'}
              borderColor={isDark ? 'border-red-800' : 'border-red-300'}
              isDark={isDark}
            />
          )}

          {idea.idea && (
            <Section
              icon="lightbulb"
              title="The Idea"
              content={idea.idea}
              accentColor="text-[#FBBF24]"
              bgColor={isDark ? 'bg-amber-900/20' : 'bg-amber-50'}
              borderColor={isDark ? 'border-amber-700' : 'border-amber-300'}
              isDark={isDark}
              highlighted
            />
          )}

          {idea.product && (
            <Section
              icon="build"
              title="Product"
              content={idea.product}
              accentColor="text-blue-500"
              bgColor={isDark ? 'bg-blue-900/20' : 'bg-blue-50'}
              borderColor={isDark ? 'border-blue-800' : 'border-blue-300'}
              isDark={isDark}
            />
          )}

          {idea.business_model && (
            <Section
              icon="attach_money"
              title="Business Model"
              content={idea.business_model}
              accentColor="text-green-500"
              bgColor={isDark ? 'bg-green-900/20' : 'bg-green-50'}
              borderColor={isDark ? 'border-green-800' : 'border-green-300'}
              isDark={isDark}
            />
          )}

          {idea.end_goal && (
            <Section
              icon="star"
              title="End Goal"
              content={idea.end_goal}
              accentColor="text-purple-500"
              bgColor={isDark ? 'bg-purple-900/20' : 'bg-purple-50'}
              borderColor={isDark ? 'border-purple-800' : 'border-purple-300'}
              isDark={isDark}
            />
          )}
        </div>

        {/* Footer */}
        <div className={`sticky bottom-0 p-6 border-t-4
          ${isDark ? 'bg-[#171717] border-gray-600' : 'bg-white border-black'}`}>
          <a
            href={idea.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#FBBF24] text-black font-bold text-lg border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Read Original Article
            <span className="material-icons">open_in_new</span>
          </a>
        </div>
      </div>
    </div>
  );
}

function Section({
  icon,
  title,
  content,
  accentColor,
  bgColor,
  borderColor,
  isDark,
  highlighted = false
}: {
  icon: string;
  title: string;
  content: string;
  accentColor: string;
  bgColor: string;
  borderColor: string;
  isDark: boolean;
  highlighted?: boolean;
}) {
  return (
    <div className={`p-5 border-4 ${highlighted ? `${bgColor} ${borderColor}` : isDark ? 'bg-gray-800 border-gray-600' : 'bg-gray-50 border-black'}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 flex items-center justify-center border-2 ${isDark ? 'border-gray-500 bg-gray-700' : 'border-black bg-white'}`}>
          <span className={`material-icons ${accentColor}`}>{icon}</span>
        </div>
        <h3 className={`text-lg font-bold uppercase tracking-wider ${accentColor}`} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {title}
        </h3>
      </div>
      <p className={`leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{content}</p>
    </div>
  );
}
