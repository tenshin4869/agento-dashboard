import Parser from 'rss-parser';

const parser = new Parser();

export async function fetchFeed(url, source, limit = 5) {
  try {
    const feed = await parser.parseURL(url);
    return (feed.items || []).slice(0, limit).map((item) => ({
      source,
      title: item.title || '(no title)',
      link: item.link,
      pubDate: item.pubDate || item.isoDate || null
    }));
  } catch {
    return [];
  }
}
