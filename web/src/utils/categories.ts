import { Idea } from '@/types';

// Category colors for consistent styling across components
export const categoryColors: Record<string, { light: string; dark: string; text: string; darkText: string }> = {
  'SaaS': { light: 'bg-purple-200', dark: 'bg-purple-900', text: 'text-purple-800', darkText: 'text-purple-200' },
  'AI': { light: 'bg-yellow-200', dark: 'bg-yellow-900', text: 'text-yellow-800', darkText: 'text-yellow-200' },
  'Tech': { light: 'bg-pink-200', dark: 'bg-pink-900', text: 'text-pink-800', darkText: 'text-pink-200' },
  'Media': { light: 'bg-blue-200', dark: 'bg-blue-900', text: 'text-blue-800', darkText: 'text-blue-200' },
  'Housing': { light: 'bg-green-200', dark: 'bg-green-900', text: 'text-green-800', darkText: 'text-green-200' },
  'E-comm': { light: 'bg-teal-200', dark: 'bg-teal-900', text: 'text-teal-800', darkText: 'text-teal-200' },
  'DevTools': { light: 'bg-gray-200', dark: 'bg-gray-700', text: 'text-gray-800', darkText: 'text-gray-200' },
  'HR': { light: 'bg-indigo-200', dark: 'bg-indigo-900', text: 'text-indigo-800', darkText: 'text-indigo-200' },
  'Finance': { light: 'bg-orange-200', dark: 'bg-orange-900', text: 'text-orange-800', darkText: 'text-orange-200' },
  'Wellness': { light: 'bg-cyan-200', dark: 'bg-cyan-900', text: 'text-cyan-800', darkText: 'text-cyan-200' },
  'F&B': { light: 'bg-red-200', dark: 'bg-red-900', text: 'text-red-800', darkText: 'text-red-200' },
  'Marketplace': { light: 'bg-amber-200', dark: 'bg-amber-900', text: 'text-amber-800', darkText: 'text-amber-200' },
};

// All available categories in display order
export const ALL_CATEGORIES = [
  'AI', 'SaaS', 'Marketplace', 'DevTools', 'Finance', 'Wellness',
  'Media', 'E-comm', 'Housing', 'HR', 'F&B', 'Tech'
];

// Simple keyword-based category detection
export function detectCategories(idea: Idea): string[] {
  const text = [idea.title, idea.idea, idea.problem].filter(Boolean).join(' ').toLowerCase();
  const categories: string[] = [];

  if (text.includes('ai') || text.includes('artificial intelligence') || text.includes('machine learning') || text.includes('gpt') || text.includes('llm')) {
    categories.push('AI');
  }
  if (text.includes('saas') || text.includes('software as a service') || text.includes('subscription')) {
    categories.push('SaaS');
  }
  if (text.includes('marketplace') || text.includes('platform') || text.includes('airbnb for')) {
    categories.push('Marketplace');
  }
  if (text.includes('developer') || text.includes('github') || text.includes('api') || text.includes('devtool') || text.includes('coding')) {
    categories.push('DevTools');
  }
  if (text.includes('food') || text.includes('restaurant') || text.includes('drink') || text.includes('beverage') || text.includes('energy drink')) {
    categories.push('F&B');
  }
  if (text.includes('health') || text.includes('wellness') || text.includes('fitness') || text.includes('meditation') || text.includes('sleep') || text.includes('dream')) {
    categories.push('Wellness');
  }
  if (text.includes('finance') || text.includes('fintech') || text.includes('crypto') || text.includes('banking') || text.includes('payment')) {
    categories.push('Finance');
  }
  if (text.includes('housing') || text.includes('real estate') || text.includes('property') || text.includes('rent')) {
    categories.push('Housing');
  }
  if (text.includes('ecommerce') || text.includes('e-commerce') || text.includes('shopping') || text.includes('retail')) {
    categories.push('E-comm');
  }
  if (text.includes('hiring') || text.includes('recruit') || text.includes('job') || text.includes('hr') || text.includes('employee')) {
    categories.push('HR');
  }
  if (text.includes('media') || text.includes('content') || text.includes('video') || text.includes('streaming') || text.includes('social')) {
    categories.push('Media');
  }
  if (categories.length === 0) {
    categories.push('Tech');
  }

  return categories.slice(0, 2); // Max 2 categories
}

// Get category counts from a list of ideas
export function getCategoryCounts(ideas: Idea[]): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const category of ALL_CATEGORIES) {
    counts[category] = 0;
  }

  for (const idea of ideas) {
    const categories = detectCategories(idea);
    for (const cat of categories) {
      counts[cat] = (counts[cat] || 0) + 1;
    }
  }

  return counts;
}
