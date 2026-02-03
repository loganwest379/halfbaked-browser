# Half Baked Browser

A web scraper and viewer for the [Half Baked Newsletter](https://www.gethalfbaked.com) startup ideas archive.

## Project Structure

```
halfbaked-browser/
├── scraper/
│   ├── scraper.py         # Python scraper using Playwright
│   └── requirements.txt   # Python dependencies
├── web/
│   ├── src/
│   │   ├── app/           # Next.js app router pages
│   │   ├── components/    # React components
│   │   └── types.ts       # TypeScript types
│   └── public/
│       └── ideas.json     # Scraped data (copy here after scraping)
└── README.md
```

## Scraper Setup

1. Install Python dependencies:
   ```bash
   cd scraper
   pip install -r requirements.txt
   ```

2. Install Playwright browsers:
   ```bash
   playwright install chromium
   ```

3. Run the scraper:
   ```bash
   python scraper.py
   ```

   Options:
   - `--output/-o`: Output file path (default: `ideas.json`)
   - `--limit/-l`: Limit number of articles to scrape (useful for testing)

   Example:
   ```bash
   # Scrape all articles
   python scraper.py

   # Scrape only 10 articles for testing
   python scraper.py --limit 10

   # Custom output path
   python scraper.py --output ../web/public/ideas.json
   ```

4. Copy the output to the web app:
   ```bash
   cp ideas.json ../web/public/
   ```

## Web App Setup

1. Install dependencies:
   ```bash
   cd web
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Make sure `ideas.json` is in `web/public/`

2. Deploy the `web` directory:
   ```bash
   cd web
   npx vercel
   ```

   Or connect your GitHub repo to Vercel and set the root directory to `web`.

## Features

- Search across all idea fields (title, problem, idea, product, business model, end goal)
- Click any card to view full details in a modal
- Links to original articles
- Dark mode design
- Responsive grid layout

## Tech Stack

**Scraper:**
- Python 3.10+
- Playwright (for JavaScript-rendered pages)
- BeautifulSoup (for HTML parsing)

**Web:**
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
