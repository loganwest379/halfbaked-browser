#!/usr/bin/env python3
"""
Half Baked Newsletter Scraper
Scrapes startup ideas from gethalfbaked.com - extracts ONLY the business ideas,
not ads, sponsors, or other content.
"""

import json
import re
import time
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path

import requests
from bs4 import BeautifulSoup


class HalfBakedScraper:
    BASE_URL = "https://www.gethalfbaked.com"
    SITEMAP_URL = f"{BASE_URL}/sitemap.xml"
    RATE_LIMIT_DELAY = 1.0  # seconds between requests

    # Common emojis used in idea titles
    IDEA_EMOJIS = r'[📵😴💡🚀🎯💰🔥⚡🌟🎨🛠️🏠🍔💪🧠🎮📱💻🌐🔐📊🎵📸🛒✈️🏋️🍕☕🎬📚🔬💊🚗🏢👔🎓💸🤖🎪🌿🎭🏆👶🐕🌍⏰🔋🧪🎁🏥🌮🍷🎤📝🔌🛡️💎🌈🏡💼🌸⭐🎲🧘🍿🔊📈🎸🌙💝🎈🦷👗🎻📮🎧💐🌺🏖️🎀🧩🖼️🎹🍩🧸💄📻🧬🛸🪴🫖🧁🎡🪐🧿🪷🌻🎾🏃🧳🎪🔑🛍️👨‍💻📦🧃🍦💳🏕️🛡🎸📽️🖥️🧵👻🎃🍂🎄🎁🎅🌴🏝️🚢✨🎶🔔🐾🦁🐶🦋🌼🍀🌈🌊⛵🛶🚲🛹🎿⛷️🏄‍♂️🏊‍♀️🤿🎣🏌️‍♂️🏀⚽🏈⚾🎱🏒🥊🥋🎯🎳🎰🎲♟️🎮🎨🎭🎪🎬🎤🎧🎼🎹🎷🎺🎸🪕🎻🥁🪘🎰💿📀📻📱📲💻🖥️🖨️⌨️🖱️💾💿]'

    # Content to skip - these indicate non-idea sections
    SKIP_PATTERNS = [
        r'beehiiv',
        r'Privacy Policy',
        r'Terms of Use',
        r'Subscribe ©',
        r'Report abuse',
        r'envelope-simple',
        r'Keep Reading',
        r'View more caret-right',
        r'Join \+\d+,\d+ others',
        r'We won\'t share your idea',
        r'Rate Today\'s Edition',
        r'What did you think',
        r'Loved it!',
        r'This ain\'t it chief',
        r'Login or Subscribe',
        r'DRUNK BUSINESS IDEA',
        r'FOUNDER FUEL',
        r'FOUNDER FINDS',
        r'JUST THE TIP',
        r'TOGETHER WITH',
        r'THE MONEYSHOT',
        r'Today\'s Sponsor',
        r'MacBook Giveaway',
        r'Before you go',
        r'That\'s All Folks',
        r'Want to Sponsor',
        r'trends, and much more in your inbox',
    ]

    def __init__(self, output_file: str = "ideas.json"):
        self.output_file = output_file
        self.ideas = []
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
        })

    def get_article_urls_from_sitemap(self) -> list[str]:
        """Fetch all article URLs from the sitemap."""
        print("Fetching sitemap...")
        response = self.session.get(self.SITEMAP_URL, timeout=30)
        response.raise_for_status()

        root = ET.fromstring(response.content)
        namespace = {'ns': 'http://www.sitemaps.org/schemas/sitemap/0.9'}

        urls = []
        for url_elem in root.findall('.//ns:url', namespace):
            loc = url_elem.find('ns:loc', namespace)
            if loc is not None and '/p/' in loc.text:
                # Filter to only article pages (startup-ideas or business-ideas)
                if 'startup-ideas' in loc.text or 'business-ideas' in loc.text:
                    urls.append(loc.text)

        print(f"Found {len(urls)} article URLs")
        return urls

    def is_skip_content(self, text: str) -> bool:
        """Check if text contains patterns we should skip."""
        for pattern in self.SKIP_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                return True
        return False

    def clean_text(self, text: str) -> str:
        """Clean and normalize extracted text."""
        if not text:
            return ""
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        # Remove common artifacts
        text = re.sub(r'^[:\-\s]+', '', text)
        text = re.sub(r'[:\-\s]+$', '', text)
        return text.strip()

    def extract_ideas_from_content(self, soup: BeautifulSoup, url: str, newsletter_date: str, newsletter_number: str) -> list[dict]:
        """Extract individual business ideas from newsletter content."""
        ideas = []

        # Get the main content - beehiiv pages may not have article tags
        content_elem = soup.select_one('article') or soup.select_one('.post-content') or soup.select_one('main') or soup.body
        if not content_elem:
            return ideas

        # Use space separator to keep text flowing properly
        full_text = content_elem.get_text(separator=' ', strip=True)
        # Normalize whitespace
        full_text = re.sub(r'\s+', ' ', full_text)

        # Skip if this looks like boilerplate
        if self.is_skip_content(full_text[:500]):
            return ideas

        # Find idea blocks by looking for the pattern:
        # Emoji + Title
        # [Optional tagline]
        # Available domain: xxx.com
        # The Problem: ...

        # Split by "Available domain" markers to find idea blocks
        parts = re.split(r'(?=Available [Dd]omain:)', full_text)

        for idx, part in enumerate(parts):
            if len(part) < 100:
                continue

            # Truncate at common footer/ad markers to avoid false positives
            for marker in ['Rate this idea', 'TOGETHER WITH', 'DRUNK BUSINESS IDEA',
                           'FOUNDER FUEL', 'FOUNDER FINDS', 'Keep Reading',
                           'Half Baked Dropping', 'beehiiv', 'Privacy Policy']:
                marker_pos = part.find(marker)
                if marker_pos > 200:  # Only truncate if marker is after substantial content
                    part = part[:marker_pos]
                    break

            if len(part) < 100:
                continue

            # Try to extract domain
            domain_match = re.search(r'Available [Dd]omain:?\s*([a-zA-Z0-9\-]+\.[a-z]{2,10})', part)
            if not domain_match:
                continue

            domain = domain_match.group(1)

            # For title, we need to look at the previous part (before "Available domain")
            # Since we split on "Available domain", parts[0] has the intro, and parts[n] starts with "Available domain"
            title = None

            if idx > 0:
                # Get the text from full_text leading up to this domain
                domain_pos = full_text.find(f"Available domain: {domain}")
                if domain_pos == -1:
                    domain_pos = full_text.find(f"Available Domain: {domain}")
                if domain_pos > 0:
                    # Look at a smaller window for the title (just before the domain)
                    before_domain = full_text[max(0, domain_pos-150):domain_pos]

                    # Find the LAST emoji + title pattern (closest to domain)
                    title_matches = list(re.finditer(rf'({self.IDEA_EMOJIS}.{{3,60}})', before_domain))
                    if title_matches:
                        title = title_matches[-1].group(1).strip()
                        # Truncate at common markers
                        for marker in [' In today', ' Available', ' Let\'s']:
                            if marker in title:
                                title = title.split(marker)[0].strip()

                    # If no emoji title, look for tagline-style text before domain
                    if not title:
                        # The text just before "Available domain" is usually a tagline
                        tagline_match = re.search(r'([A-Za-z][A-Za-z\s]{2,40})\s*$', before_domain)
                        if tagline_match:
                            tagline = tagline_match.group(1).strip()
                            if len(tagline) > 3 and not self.is_skip_content(tagline):
                                # Look for title before tagline
                                before_tagline = before_domain[:tagline_match.start()]
                                emoji_match = re.search(rf'({self.IDEA_EMOJIS}.{{3,50}})', before_tagline)
                                if emoji_match:
                                    title = emoji_match.group(1).strip()

            if not title:
                continue


            # Extract problem
            problem = None
            problem_patterns = [
                r'(?:The\s+)?Problem(?:/Opportunity)?[:\s❓]*\s*(.*?)(?=(?:The\s+)?(?:Solution|Idea)|💡|How it Works|Market Size|2\.\s*Solution)',
                r'1\.\s*Problem(?:/Opportunity)?[:\s❓]*\s*(.*?)(?=2\.\s*Solution|💡)',
            ]

            for pattern in problem_patterns:
                match = re.search(pattern, part, re.IGNORECASE | re.DOTALL)
                if match:
                    problem = self.clean_text(match.group(1))
                    if len(problem) > 30 and not self.is_skip_content(problem):
                        break
                    problem = None

            # Extract idea/solution
            idea_text = None
            idea_patterns = [
                r'In a line\s*:\s*(.*?)(?=(?:Product|🛠️|How it Works|💼|Business Model))',
                r'(?:💡\s*)?(?:The\s+)?Idea:?\s*[:\-]?\s*(.*?)(?=(?:How it Works|🛠️|Product|💼|Business Model|⭐|End Goal|Go-to-market))',
                r'Solution:?\s*(?:In a line\s*:)?\s*(.*?)(?=(?:Product|🛠️|How it Works|💼|Business Model))',
                r'TLDR:?\s*(.*?)(?=(?:1\.\s*)?Problem|The Problem)',
            ]

            for pattern in idea_patterns:
                match = re.search(pattern, part, re.IGNORECASE | re.DOTALL)
                if match:
                    idea_text = self.clean_text(match.group(1))
                    if len(idea_text) > 20 and not self.is_skip_content(idea_text):
                        break
                    idea_text = None

            # Extract product details
            product = None
            product_patterns = [
                r'Product:\s*(.*?)(?=💼|Business Model|⭐|End Goal|Go-to-market|Startup Costs|How You\'ll Get Rich)',
                r'🛠️\s*Product:?\s*(.*?)(?=💼|Business Model|⭐|End Goal)',
                r'How it Works:?\s*(.*?)(?=Go-to-market|Business Model|Startup Costs|💼)',
            ]

            for pattern in product_patterns:
                match = re.search(pattern, part, re.IGNORECASE | re.DOTALL)
                if match:
                    product = self.clean_text(match.group(1))
                    if len(product) > 20 and not self.is_skip_content(product):
                        break
                    product = None

            # Extract business model
            business_model = None
            bm_patterns = [
                r'(?:💼\s*)?Business\s*Model:?\s*[:\-]?\s*(.*?)(?=⭐|End Goal|Startup Costs|Exit|3\.\s*How You\'ll Get Rich|Rate this idea)',
                r'(?:3\.\s*)?How You\'ll Get Rich[:\s💰]*\s*(.*?)(?=Exit|Rate this idea|TOGETHER WITH|DRUNK)',
            ]

            for pattern in bm_patterns:
                match = re.search(pattern, part, re.IGNORECASE | re.DOTALL)
                if match:
                    business_model = self.clean_text(match.group(1))
                    if len(business_model) > 15 and not self.is_skip_content(business_model):
                        break
                    business_model = None

            # Extract end goal
            end_goal = None
            exit_patterns = [
                r'(?:⭐\s*)?End\s*Goal:?\s*[:\-]?\s*(.*?)(?=Rate this idea|👍|👎|Vote|TOGETHER WITH|DRUNK)',
                r'Exit\s*(?:Strategy|Multiple)?:?\s*(.*?)(?=Rate this idea|Vote|TOGETHER WITH)',
            ]

            for pattern in exit_patterns:
                match = re.search(pattern, part, re.IGNORECASE | re.DOTALL)
                if match:
                    end_goal = self.clean_text(match.group(1))
                    if len(end_goal) > 10 and not self.is_skip_content(end_goal):
                        break
                    end_goal = None

            # Debug output

            # Only add if we have enough content for a real idea
            if (problem and len(problem) > 50) or (idea_text and len(idea_text) > 30):
                ideas.append({
                    'title': title,
                    'domain': domain,
                    'date': newsletter_date,
                    'newsletter_number': newsletter_number,
                    'url': url,
                    'problem': problem,
                    'idea': idea_text,
                    'product': product,
                    'business_model': business_model,
                    'end_goal': end_goal,
                })

        return ideas

    def extract_date(self, soup: BeautifulSoup) -> str | None:
        """Extract and normalize the article date."""
        date = None
        date_selectors = [
            'time',
            '[datetime]',
            '.post-date',
            '.date',
            'meta[property="article:published_time"]',
        ]

        for selector in date_selectors:
            date_elem = soup.select_one(selector)
            if date_elem:
                if date_elem.get('datetime'):
                    date = date_elem['datetime']
                elif date_elem.get('content'):
                    date = date_elem['content']
                else:
                    date = date_elem.get_text(strip=True)
                if date:
                    break

        if date:
            try:
                for fmt in ['%Y-%m-%dT%H:%M:%S.%fZ', '%Y-%m-%dT%H:%M:%SZ', '%Y-%m-%d', '%B %d, %Y', '%b %d, %Y']:
                    try:
                        parsed_date = datetime.strptime(date.split('T')[0] if 'T' in date else date, fmt.split('T')[0])
                        return parsed_date.strftime('%Y-%m-%d')
                    except ValueError:
                        continue
            except Exception:
                pass

        return date

    def extract_newsletter_number(self, title: str, url: str) -> str | None:
        """Extract the newsletter issue number."""
        # Try from title first
        match = re.search(r'#(\d+)', title)
        if match:
            return match.group(1)

        # Try from URL
        match = re.search(r'ideas-(\d+)', url)
        if match:
            return match.group(1)

        return None

    def parse_article(self, html: str, url: str) -> list[dict]:
        """Parse article HTML and extract all ideas."""
        soup = BeautifulSoup(html, 'html.parser')

        # Extract title for newsletter number
        title_elem = soup.find('h1') or soup.find('title')
        page_title = title_elem.get_text(strip=True) if title_elem else ""
        page_title = re.sub(r'\s*[-|]\s*Half Baked.*$', '', page_title)

        # Get date and newsletter number
        date = self.extract_date(soup)
        newsletter_number = self.extract_newsletter_number(page_title, url)

        # Extract all ideas from this newsletter
        ideas = self.extract_ideas_from_content(soup, url, date, newsletter_number)

        return ideas

    def scrape_article(self, url: str) -> list[dict]:
        """Scrape a single article using requests."""
        try:
            response = self.session.get(url, timeout=30)
            if response.status_code != 200:
                print(f"  Got status {response.status_code}")
                return []
            return self.parse_article(response.text, url)

        except requests.Timeout:
            print(f"  Timeout loading {url}")
            return []
        except requests.RequestException as e:
            print(f"  Error scraping {url}: {e}")
            return []

    def run(self, limit: int | None = None):
        """Run the full scraping process."""
        urls = self.get_article_urls_from_sitemap()

        if limit:
            urls = urls[:limit]

        print(f"\nStarting to scrape {len(urls)} articles...")
        print("=" * 50)

        for i, url in enumerate(urls, 1):
            print(f"[{i}/{len(urls)}] Scraping: {url.split('/')[-1][:50]}...")

            ideas = self.scrape_article(url)

            if ideas:
                self.ideas.extend(ideas)
                for idea in ideas:
                    title_preview = idea['title'][:40] if idea['title'] else 'Unknown'
                    # Remove emojis for console output to avoid encoding errors
                    title_preview = title_preview.encode('ascii', 'ignore').decode('ascii')
                    print(f"  + Extracted: {title_preview}...")
            else:
                print(f"  - Could not extract ideas")

            # Rate limiting
            if i < len(urls):
                time.sleep(self.RATE_LIMIT_DELAY)

        print("\n" + "=" * 50)
        print(f"Scraping complete! Extracted {len(self.ideas)} ideas.")

        # Save to JSON
        self.save_to_json()

    def save_to_json(self):
        """Save scraped ideas to JSON file."""
        output_path = Path(self.output_file)

        # Sort by date (newest first), then by newsletter number
        self.ideas.sort(
            key=lambda x: (x.get('date') or '0000-00-00', x.get('newsletter_number') or '0'),
            reverse=True
        )

        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(self.ideas, f, indent=2, ensure_ascii=False)

        print(f"Saved {len(self.ideas)} ideas to {output_path}")


def main():
    import argparse

    parser = argparse.ArgumentParser(description='Scrape Half Baked newsletter')
    parser.add_argument('--output', '-o', default='ideas.json', help='Output JSON file')
    parser.add_argument('--limit', '-l', type=int, help='Limit number of articles to scrape')

    args = parser.parse_args()

    scraper = HalfBakedScraper(output_file=args.output)
    scraper.run(limit=args.limit)


if __name__ == '__main__':
    main()
