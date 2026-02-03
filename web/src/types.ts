export interface Idea {
  title: string;
  domain: string | null;
  date: string | null;
  newsletter_number: string | null;
  url: string;
  problem: string | null;
  idea: string | null;
  product: string | null;
  business_model: string | null;
  end_goal: string | null;
}

export type ViewMode = 'cards' | 'scroll';
