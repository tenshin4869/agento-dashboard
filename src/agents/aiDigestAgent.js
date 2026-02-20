import { fetchFeed } from '../services/rss.js';

export async function runAiDigestAgent() {
  const [zenn, note, qiita] = await Promise.all([
    fetchFeed('https://zenn.dev/feed', 'Zenn', 3),
    fetchFeed('https://note.com/topic/ai/rss', 'note', 3),
    fetchFeed('https://qiita.com/tags/AI/feed', 'Qiita', 3)
  ]);

  const merged = [...zenn, ...note, ...qiita]
    .sort((a, b) => new Date(b.pubDate || 0) - new Date(a.pubDate || 0))
    .slice(0, 6);

  if (!merged.length) {
    throw new Error('記事を取得できませんでした');
  }

  const lines = merged.map((item, i) => `${i + 1}. [${item.source}] ${item.title}`);
  return { summary: lines.join(' / ') };
}
