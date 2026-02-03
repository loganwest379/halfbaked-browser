'use client';

import { categoryColors, ALL_CATEGORIES } from '@/utils/categories';

interface TagFilterProps {
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  onClearAll: () => void;
  categoryCounts: Record<string, number>;
  isDark: boolean;
}

export default function TagFilter({
  selectedTags,
  onTagToggle,
  onClearAll,
  categoryCounts,
  isDark
}: TagFilterProps) {
  const hasSelection = selectedTags.length > 0;

  return (
    <div className={`p-4 border-4 ${isDark ? 'bg-[#171717] border-gray-700' : 'bg-white border-black'}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Filter by Category
        </h3>
        {hasSelection && (
          <button
            onClick={onClearAll}
            className={`text-xs font-bold uppercase px-2 py-1 border-2 transition-all
              ${isDark
                ? 'border-gray-600 text-gray-400 hover:border-[#FBBF24] hover:text-[#FBBF24]'
                : 'border-black text-gray-600 hover:border-[#FBBF24] hover:text-[#FBBF24]'}`}
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {ALL_CATEGORIES.map((category) => {
          const colors = categoryColors[category];
          const isSelected = selectedTags.includes(category);
          const count = categoryCounts[category] || 0;

          return (
            <button
              key={category}
              onClick={() => onTagToggle(category)}
              className={`px-3 py-1.5 text-xs font-bold uppercase border-2 transition-all flex items-center gap-1.5
                ${isSelected
                  ? `${isDark ? colors.dark : colors.light} ${isDark ? colors.darkText : colors.text} border-[#FBBF24] shadow-[2px_2px_0px_0px_rgba(251,191,36,1)]`
                  : isDark
                    ? `bg-transparent border-gray-600 text-gray-400 hover:border-gray-500 hover:text-gray-300`
                    : `bg-transparent border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-700`
                }`}
            >
              <span>{category}</span>
              <span className={`text-[10px] px-1 rounded ${
                isSelected
                  ? isDark ? 'bg-black/30' : 'bg-black/10'
                  : isDark ? 'bg-gray-700' : 'bg-gray-200'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {hasSelection && (
        <div className={`mt-3 pt-3 border-t-2 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            Showing ideas tagged with: <span className="text-[#FBBF24] font-bold">{selectedTags.join(', ')}</span>
          </p>
        </div>
      )}
    </div>
  );
}
