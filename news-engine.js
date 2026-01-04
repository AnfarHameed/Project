const NewsEngine = {
    // RSS Feed Configuration
    config: {
        rssUrl: 'https://www.inman.com/feed/', // Primary Source: Inman Real Estate News
        apiUrl: 'https://api.rss2json.com/v1/api.json',
        cacheKey: 'pat_news_cache',
        cacheDuration: 60 * 60 * 1000 // 1 hour in milliseconds
    },

    // Initialize the engine
    init: async function () {
        // Check cache first
        const cachedData = this.getCache();
        if (cachedData) {
            console.log('News Engine: Loaded from cache');
            this.renderNews(cachedData);
            return;
        }

        // Fetch fresh data
        console.log('News Engine: Fetching fresh data...');
        await this.fetchNews();
    },

    // Get data from LocalStorage
    getCache: function () {
        const cache = localStorage.getItem(this.config.cacheKey);
        if (!cache) return null;

        const { timestamp, data } = JSON.parse(cache);
        const now = new Date().getTime();

        // Check expiry
        if (now - timestamp > this.config.cacheDuration) {
            console.log('News Engine: Cache expired');
            return null;
        }

        return data;
    },

    // Fetch data from API
    fetchNews: async function () {
        try {
            const response = await fetch(`${this.config.apiUrl}?rss_url=${encodeURIComponent(this.config.rssUrl)}`);
            const data = await response.json();

            if (data.status === 'ok') {
                const articles = this.parseArticles(data.items);
                this.setCache(articles);
                this.renderNews(articles);
                this.updateBadge(true); // Pulse badge
            } else {
                console.error('News Engine: API Error', data);
            }
        } catch (error) {
            console.error('News Engine: Network Error', error);
        }
    },

    // Parse and format articles
    parseArticles: function (items) {
        return items.slice(0, 9).map(item => {
            // Extract image from content if enclosure or thumbnail is missing
            let image = item.thumbnail || item.enclosure?.link;
            if (!image) {
                const imgMatch = item.content.match(/<img[^>]+src="([^">]+)"/);
                image = imgMatch ? imgMatch[1] : 'assets/images/news-placeholder.jpg'; // Fallback
            }

            // Calculate Reading Time
            const wordCount = item.content.replace(/<[^>]*>/g, '').split(/\s+/).length;
            const readTime = Math.ceil(wordCount / 200);

            return {
                title: item.title,
                link: item.link,
                date: new Date(item.pubDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                image: image,
                summary: item.description.replace(/<[^>]*>/g, '').substring(0, 100) + '...',
                readTime: `${readTime} min read`
            };
        });
    },

    // Save to LocalStorage
    setCache: function (data) {
        const cache = {
            timestamp: new Date().getTime(),
            data: data
        };
        localStorage.setItem(this.config.cacheKey, JSON.stringify(cache));
    },

    // Render News Grid
    renderNews: function (articles) {
        const container = document.getElementById('news-grid');
        if (!container) return;

        container.innerHTML = articles.map(article => `
            <div class="news-card glass-card">
                <div class="news-image-wrapper">
                    <img src="${article.image}" alt="${article.title}" loading="lazy">
                    <div class="news-overlay">
                        <a href="${article.link}" target="_blank" class="btn btn-gold btn-sm">Read Analysis</a>
                    </div>
                </div>
                <div class="news-content">
                    <div class="news-meta">
                        <span class="news-date">${article.date}</span>
                        <span class="news-time"><i class="far fa-clock"></i> ${article.readTime}</span>
                    </div>
                    <h3 class="news-title">${article.title}</h3>
                    <p class="news-summary">${article.summary}</p>
                </div>
            </div>
        `).join('');
    },

    // Update Badge visibility
    updateBadge: function (isNew) {
        const badge = document.querySelector('.live-badge');
        if (badge && isNew) {
            badge.style.display = 'inline-block';
        }
    }
};

// Auto-init if on homepage
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('news-grid')) {
        NewsEngine.init();
    }
});
