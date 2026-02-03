'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Idea } from '@/types';

interface InfiniteScrollViewProps {
  ideas: Idea[];
  onIdeaClick: (idea: Idea) => void;
  isDark: boolean;
  pageSize?: number;
}

export default function InfiniteScrollView({
  ideas,
  onIdeaClick,
  isDark,
  pageSize = 12,
}: InfiniteScrollViewProps) {
  const [displayedCount, setDisplayedCount] = useState(pageSize);
  const loaderRef = useRef<HTMLDivElement>(null);

  const displayedIdeas = ideas.slice(0, displayedCount);
  const hasMore = displayedCount < ideas.length;

  const loadMore = useCallback(() => {
    if (hasMore) {
      setDisplayedCount((prev) => Math.min(prev + pageSize, ideas.length));
    }
  }, [hasMore, pageSize, ideas.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  // Reset when ideas change (e.g., search filter)
  useEffect(() => {
    setDisplayedCount(pageSize);
  }, [ideas, pageSize]);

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

  return (
    <div className="space-y-6">
      {displayedIdeas.map((idea, index) => (
        <article
          key={idea.url || index}
          onClick={() => onIdeaClick(idea)}
          className={`cursor-pointer p-6 border-4 transition-all duration-200
            ${isDark
              ? 'bg-[#171717] border-gray-600 hover:border-[#FBBF24]'
              : 'bg-white border-black hover:border-[#FBBF24]'
            }`}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {idea.newsletter_number && (
                  <span className={`px-3 py-1 text-sm font-bold border-2
                    ${isDark
                      ? 'bg-[#FBBF24] text-black border-[#FBBF24]'
                      : 'bg-[#FBBF24] text-black border-black'
                    }`}>
                    #{idea.newsletter_number}
                  </span>
                )}
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {formatDate(idea.date) || 'Unknown date'}
                </span>
              </div>
              <h3
                className={`text-2xl font-bold leading-tight
                  ${isDark ? 'text-white' : 'text-black'}`}
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {idea.title}
              </h3>
              {idea.domain && (
                <p className={`text-sm mt-1 ${isDark ? 'text-[#FBBF24]' : 'text-purple-600'}`}>
                  {idea.domain}
                </p>
              )}
            </div>
            <div className={`p-2 border-2 ${isDark ? 'border-gray-600' : 'border-black'}`}>
              <svg className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>

          {/* Idea summary */}
          {idea.idea && (
            <div className={`mb-4 p-4 border-l-4 border-[#FBBF24] ${isDark ? 'bg-gray-800' : 'bg-yellow-50'}`}>
              <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {idea.idea}
              </p>
            </div>
          )}

          {/* Problem preview */}
          {idea.problem && (
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="font-bold text-red-500">Problem: </span>
              {idea.problem.length > 200 ? idea.problem.substring(0, 200) + '...' : idea.problem}
            </div>
          )}

          {/* Quick stats */}
          <div className={`flex gap-4 mt-4 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            {idea.product && (
              <span className={`text-xs px-2 py-1 ${isDark ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'}`}>
                Has Product Details
              </span>
            )}
            {idea.business_model && (
              <span className={`text-xs px-2 py-1 ${isDark ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-800'}`}>
                Has Business Model
              </span>
            )}
            {idea.end_goal && (
              <span className={`text-xs px-2 py-1 ${isDark ? 'bg-purple-900 text-purple-200' : 'bg-purple-100 text-purple-800'}`}>
                Has Exit Strategy
              </span>
            )}
          </div>
        </article>
      ))}

      {/* Loading indicator */}
      <div ref={loaderRef} className="py-8 text-center">
        {hasMore ? (
          <div className={`flex items-center justify-center gap-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Loading more ideas...
          </div>
        ) : (
          <p className={isDark ? 'text-gray-500' : 'text-gray-400'}>
            You've reached the end! ({ideas.length} ideas total)
          </p>
        )}
      </div>
    </div>
  );
}
