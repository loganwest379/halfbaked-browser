'use client';

import { useState, useMemo, useEffect } from 'react';
import { Idea, ViewMode } from '@/types';
import IdeaCard from '@/components/IdeaCard';
import IdeaModal from '@/components/IdeaModal';
import SearchBar from '@/components/SearchBar';
import TagFilter from '@/components/TagFilter';
import InfiniteScrollView from '@/components/InfiniteScrollView';
import { detectCategories, getCategoryCounts } from '@/utils/categories';

export default function Home() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDark, setIsDark] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    fetch('/ideas.json')
      .then((res) => res.json())
      .then((data) => {
        setIdeas(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load ideas:', err);
        setIsLoading(false);
      });
  }, []);

  const toggleDarkMode = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
    document.documentElement.classList.toggle('light');
  };

  // Filter by both text search and selected tags
  const filteredIdeas = useMemo(() => {
    let filtered = ideas;

    // Filter by selected tags
    if (selectedTags.length > 0) {
      filtered = filtered.filter((idea) => {
        const ideaCategories = detectCategories(idea);
        return selectedTags.some((tag) => ideaCategories.includes(tag));
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((idea) => {
        const searchableText = [
          idea.title,
          idea.problem,
          idea.idea,
          idea.product,
          idea.business_model,
          idea.end_goal,
          idea.domain,
          idea.newsletter_number,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchableText.includes(query);
      });
    }

    return filtered;
  }, [ideas, searchQuery, selectedTags]);

  // Get category counts for the tag filter
  const categoryCounts = useMemo(() => getCategoryCounts(ideas), [ideas]);

  // Tag toggle handler
  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <main className={`min-h-screen ${isDark ? 'bg-[#0A0A0A] text-gray-100' : 'bg-gray-100 text-gray-900'} transition-colors duration-300`}>
      {/* Navigation */}
      <nav className={`border-b-4 ${isDark ? 'border-gray-700 bg-[#171717]' : 'border-black bg-white'} py-4 sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            {/* Hamburger Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`p-2 border-2 transition-all mr-2
                ${isDark
                  ? 'border-gray-600 bg-[#171717] hover:bg-gray-800'
                  : 'border-black bg-white hover:bg-gray-100'}
                ${menuOpen ? 'bg-[#FBBF24] border-[#FBBF24]' : ''}`}
              aria-label="Toggle menu"
            >
              <svg className={`w-6 h-6 ${menuOpen ? 'text-black' : isDark ? 'text-white' : 'text-black'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            <div className={`h-10 w-10 bg-[#FBBF24] flex items-center justify-center border-2 border-black ${isDark ? 'shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]' : 'shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'}`}>
              <span className="material-icons text-black font-bold">search</span>
            </div>
            <span className={`hidden sm:inline ${isDark ? 'bg-white text-black' : 'bg-black text-white'} px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 ${isDark ? 'border-white' : 'border-black'}`}>
              Half Baked Browser
            </span>
          </div>

          {/* View Toggle Buttons - Desktop */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-4 py-2 border-2 font-bold text-sm transition-all
                ${viewMode === 'cards'
                  ? 'bg-[#FBBF24] border-[#FBBF24] text-black'
                  : isDark
                    ? 'border-gray-600 text-gray-400 hover:border-[#FBBF24]'
                    : 'border-black text-gray-600 hover:border-[#FBBF24]'
                }`}
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                Cards
              </span>
            </button>
            <button
              onClick={() => setViewMode('scroll')}
              className={`px-4 py-2 border-2 font-bold text-sm transition-all
                ${viewMode === 'scroll'
                  ? 'bg-[#FBBF24] border-[#FBBF24] text-black'
                  : isDark
                    ? 'border-gray-600 text-gray-400 hover:border-[#FBBF24]'
                    : 'border-black text-gray-600 hover:border-[#FBBF24]'
                }`}
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                Scroll
              </span>
            </button>
          </div>

          <button
            onClick={toggleDarkMode}
            className={`p-2 border-2 ${isDark ? 'border-white bg-black hover:bg-gray-800' : 'border-black bg-white hover:bg-gray-100'} transition-all ${isDark ? 'shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]' : 'shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'} active:shadow-none active:translate-x-[3px] active:translate-y-[3px]`}
          >
            <span className={`material-icons ${isDark ? 'text-white' : 'text-black'}`}>
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>

        {/* Slide-out Menu */}
        {menuOpen && (
          <div className={`absolute top-full left-0 right-0 border-b-4 ${isDark ? 'bg-[#171717] border-gray-700' : 'bg-white border-black'} py-4 px-4 shadow-lg`}>
            <div className="max-w-7xl mx-auto">
              <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                View Mode
              </h3>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => { setViewMode('cards'); setMenuOpen(false); }}
                  className={`w-full p-4 border-2 text-left font-bold transition-all flex items-center gap-3
                    ${viewMode === 'cards'
                      ? 'bg-[#FBBF24] border-[#FBBF24] text-black'
                      : isDark
                        ? 'border-gray-600 text-white hover:border-[#FBBF24]'
                        : 'border-black text-black hover:border-[#FBBF24]'
                    }`}
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                  <div>
                    <div>Card View</div>
                    <div className={`text-xs font-normal ${viewMode === 'cards' ? 'text-black/70' : isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Browse ideas as clickable cards in a grid
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => { setViewMode('scroll'); setMenuOpen(false); }}
                  className={`w-full p-4 border-2 text-left font-bold transition-all flex items-center gap-3
                    ${viewMode === 'scroll'
                      ? 'bg-[#FBBF24] border-[#FBBF24] text-black'
                      : isDark
                        ? 'border-gray-600 text-white hover:border-[#FBBF24]'
                        : 'border-black text-black hover:border-[#FBBF24]'
                    }`}
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                  <div>
                    <div>Infinite Scroll</div>
                    <div className={`text-xs font-normal ${viewMode === 'scroll' ? 'text-black/70' : isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Continuously scroll through ideas, loads 12 at a time
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Close menu when clicking outside */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Hero Section */}
      <header className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative overflow-hidden">
        {/* Decorative elements */}
        <div className={`absolute top-10 right-10 w-24 h-24 bg-[#9333EA] rounded-full border-4 border-black hidden lg:block ${isDark ? 'opacity-40' : 'opacity-20'} blur-xl`}></div>
        <div className={`absolute bottom-10 left-10 w-32 h-32 bg-[#FBBF24] transform rotate-12 border-4 border-black hidden lg:block ${isDark ? 'opacity-40' : 'opacity-20'} blur-xl`}></div>

        <h1 className={`text-5xl md:text-7xl font-bold tracking-tight mb-4 ${isDark ? 'text-white drop-shadow-brutal-purple' : 'text-black drop-shadow-brutal'}`} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Half Baked{' '}
          <span className="text-[#FBBF24] italic underline decoration-4 underline-offset-4" style={{ textDecorationColor: isDark ? 'white' : 'black' }}>
            Browser
          </span>
        </h1>
        <p className={`max-w-2xl mx-auto text-lg md:text-xl ${isDark ? 'text-gray-300' : 'text-gray-700'} leading-relaxed`}>
          Browse startup ideas from the Half Baked newsletter. Click any idea to see full details.
        </p>

        {/* Search Bar */}
        <div className="mt-8 max-w-3xl mx-auto">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            resultCount={filteredIdeas.length}
            totalCount={ideas.length}
            isDark={isDark}
          />
        </div>

        {/* Tag Filter */}
        <div className="mt-6 max-w-4xl mx-auto">
          <TagFilter
            selectedTags={selectedTags}
            onTagToggle={handleTagToggle}
            onClearAll={() => setSelectedTags([])}
            categoryCounts={categoryCounts}
            isDark={isDark}
          />
        </div>

        {/* View mode indicator */}
        <div className={`mt-6 text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Viewing as: <span className="font-bold text-[#FBBF24]">{viewMode === 'cards' ? 'Cards' : 'Infinite Scroll'}</span>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className={`flex items-center gap-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Loading ideas...
            </div>
          </div>
        )}

        {/* No Results */}
        {!isLoading && filteredIdeas.length === 0 && (
          <div className="text-center py-20">
            <div className={`w-16 h-16 mx-auto mb-6 flex items-center justify-center border-4 ${isDark ? 'border-gray-600 bg-gray-800' : 'border-black bg-gray-100'}`}>
              <svg className={`w-8 h-8 ${isDark ? 'text-gray-500' : 'text-gray-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-black'} mb-2`} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>No ideas found</h3>
            <p className={isDark ? 'text-gray-500' : 'text-gray-600'}>Try adjusting your search terms</p>
          </div>
        )}

        {/* Ideas Display */}
        {!isLoading && filteredIdeas.length > 0 && (
          <>
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredIdeas.map((idea, index) => (
                  <IdeaCard
                    key={idea.url || index}
                    idea={idea}
                    onClick={() => setSelectedIdea(idea)}
                    isDark={isDark}
                  />
                ))}
              </div>
            ) : (
              <InfiniteScrollView
                ideas={filteredIdeas}
                onIdeaClick={setSelectedIdea}
                isDark={isDark}
                pageSize={12}
              />
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className={`${isDark ? 'bg-[#171717] border-t-4 border-gray-700' : 'bg-black text-white'} py-12 border-t-8 border-[#FBBF24]`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="mb-8 md:mb-0 text-center md:text-left">
            <h2 className="text-3xl font-bold text-[#FBBF24] mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Half Baked</h2>
            <p className="text-gray-400 text-sm max-w-sm">Curating startup ideas from the Half Baked newsletter.</p>
          </div>
          <div className="flex space-x-6">
            <a
              href="https://www.gethalfbaked.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-[#FBBF24] transition-colors text-lg font-bold"
            >
              Newsletter
            </a>
            <a
              href="https://twitter.com/halfbakedbiz"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-[#FBBF24] transition-colors text-lg font-bold"
            >
              Twitter
            </a>
          </div>
        </div>
        <div className="text-center mt-12 text-gray-600 text-xs uppercase tracking-widest">
          &copy; {new Date().getFullYear()} Half Baked Browser
        </div>
      </footer>

      {/* Modal */}
      {selectedIdea && (
        <IdeaModal idea={selectedIdea} onClose={() => setSelectedIdea(null)} isDark={isDark} />
      )}
    </main>
  );
}
