'use client';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
  totalCount: number;
  isDark: boolean;
}

export default function SearchBar({ value, onChange, resultCount, totalCount, isDark }: SearchBarProps) {
  return (
    <div className="relative group">
      {/* Glow effect on hover */}
      <div className={`absolute -inset-1 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 ${isDark ? 'bg-white' : 'bg-black'}`}></div>

      <div className="relative flex items-center">
        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 material-icons text-gray-500 text-3xl">
          search
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search ideas, problems, business models..."
          className={`w-full py-5 pl-14 pr-12 text-lg border-4 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-[#FBBF24] focus:border-transparent transition-all
            ${isDark
              ? 'bg-[#171717] border-gray-600 text-white shadow-[8px_8px_0px_0px_rgba(255,255,255,1)]'
              : 'bg-white border-black text-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]'}`}
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className={`absolute right-4 top-1/2 -translate-y-1/2 p-1 transition-colors
              ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}
          >
            <span className="material-icons">close</span>
          </button>
        )}
      </div>

      {/* Result counter and popular searches */}
      <div className="mt-4 flex flex-wrap justify-between items-center gap-2 text-sm font-bold uppercase tracking-wider">
        <span className="bg-[#FBBF24] px-2 py-1 text-black border-2 border-black">
          {value ? `${resultCount} of ${totalCount}` : `${totalCount} startup ideas to explore`}
        </span>
        <div className={`hidden sm:flex space-x-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          <span>Popular:</span>
          <button
            onClick={() => onChange('AI')}
            className="hover:underline decoration-2 decoration-[#FBBF24] hover:text-[#FBBF24]"
          >
            AI
          </button>
          <span>,</span>
          <button
            onClick={() => onChange('SaaS')}
            className="hover:underline decoration-2 decoration-[#FBBF24] hover:text-[#FBBF24]"
          >
            SaaS
          </button>
          <span>,</span>
          <button
            onClick={() => onChange('Marketplace')}
            className="hover:underline decoration-2 decoration-[#FBBF24] hover:text-[#FBBF24]"
          >
            Marketplace
          </button>
        </div>
      </div>
    </div>
  );
}
