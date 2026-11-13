/**
 * Wikipedia & Wikimedia Commons Real Image & Metadata Service Layer
 * Fetches real high-resolution photos, Wikipedia summary links, and Commons media.
 */

const WIKIMEDIA_BASE = 'https://commons.wikimedia.org';

export async function getWikipediaSummary(title = '') {
  if (!title) return null;
  try {
    const cleanTitle = title.split(',')[0].trim();
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const origImage = data.originalimage?.source || data.thumbnail?.source || null;
      return {
        title: data.title || cleanTitle,
        extract: data.extract || '',
        thumbnail: origImage,
        wikiUrl: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(cleanTitle)}`
      };
    }
  } catch (err) {
    console.warn('[Wikipedia API Warning]:', err.message);
  }
  return null;
}

export async function searchWikimediaImages(query = '') {
  if (!query) return [];
  const cleanQ = query.split(',')[0].trim();
  const results = [];

  // Pass 1: Try Wikipedia Summary API for official primary high-res photo & link
  try {
    const wikiData = await getWikipediaSummary(cleanQ);
    if (wikiData && wikiData.thumbnail) {
      results.push({
        title: wikiData.title,
        url: wikiData.thumbnail,
        wikiUrl: wikiData.wikiUrl,
        author: 'Wikipedia Official',
        source: 'Wikipedia'
      });
    }
  } catch (e) {}

  // Pass 2: Query Wikimedia Commons Search API for real photos
  try {
    const url = `${WIKIMEDIA_BASE}/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanQ + ' monument')}&gsrlimit=6&prop=imageinfo&iiprop=url|mime|user&format=json&origin=*`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const pages = data.query?.pages || {};
      Object.values(pages).forEach(p => {
        const info = p.imageinfo?.[0];
        if (info && info.url && (info.mime?.includes('jpeg') || info.mime?.includes('jpg') || info.mime?.includes('png') || info.url.match(/\.(jpg|jpeg|png)$/i))) {
          if (!results.some(r => r.url === info.url)) {
            results.push({
              title: p.title.replace('File:', '').replace(/\.(jpg|jpeg|png|svg)$/i, ''),
              url: info.url,
              author: info.user || 'Wikimedia Commons',
              source: 'Wikimedia Commons'
            });
          }
        }
      });
    }
  } catch (err) {
    console.warn('[Wikimedia Commons Warning]:', err.message);
  }

  // Pass 3: Curated Unsplash HD photo fallback if no images found
  if (results.length === 0) {
    const unsplashUrl = `https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80`;
    results.push({
      title: `${cleanQ} Heritage Site`,
      url: unsplashUrl,
      author: 'Unsplash Photography',
      source: 'Unsplash'
    });
  }

  return results.slice(0, 3);
}
