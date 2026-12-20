const WORKER_URL = 'https://streamex-server.snahasishdey141.workers.dev';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w342';
const IMG_ORIG = 'https://image.tmdb.org/t/p/original';

let currentUser = null;
let appSettings = { theme: 'dark', lang: 'en', region: 'IN', adult: 'false' };
let currentSlide = 0;
let slideInterval;
let playerState = { id: null, type: null, season: 1, episode: 1, anilistId: null, isAnime: false };
let seasonData = [];
let episodeView = 'list';
let navState = { view: 'home', query: null };

const prefetchedData = {};

async function prefetchEndpoint(endpoint) {
    if (prefetchedData[endpoint]) return;

    try {
        const data = await fetchAPI(endpoint);
        prefetchedData[endpoint] = data;
    } catch (e) { }
}

const activeScrollHandlers = {};

const servers = [

    { name: "StreameX Anime (Sub)", isAnime: true, key: "Streamrip", useSandbox: false },
    { name: "StreameX Anime (Dub)", isAnime: true, key: "Streamrip_dub", useSandbox: false },
    { name: "FilmU", isAnime: true, key: "FilmU", useSandbox: false },
    { name: "VidNest (Sub)", isAnime: true, key: "vidnest_anime_sub", useSandbox: false },
    { name: "VidNest (Dub)", isAnime: true, key: "vidnest_anime_dub", useSandbox: false },
    { name: "AnimePahe (Sub)", isAnime: true, key: "animepahe_sub", useSandbox: false },
    { name: "AnimePahe (Dub)", isAnime: true, key: "animepahe_dub", useSandbox: false },
    { name: "VidLink (Sub)", isAnime: true, key: "vidlink_anime_sub", useSandbox: false },
    { name: "VidLink (Dub)", isAnime: true, key: "vidlink_anime_dub", useSandbox: false },
    { name: "Nexus (Sub)", isAnime: true, key: "nexus_anime_sub", useSandbox: false },
    { name: "Nexus (Dub)", isAnime: true, key: "nexus_anime_dub", useSandbox: false },
    { name: "Megaplay (Sub)", isAnime: true, key: "megaplay_anime_sub", useSandbox: false },
    { name: "Megaplay (Dub)", isAnime: true, key: "megaplay_anime_dub", useSandbox: false },
    { name: "VidBolt (Sub)", isAnime: true, key: "vidbolt_anime_sub", useSandbox: false },
    { name: "VidBolt (Dub)", isAnime: true, key: "vidbolt_anime_dub", useSandbox: false },
    { name: "Zoryva", isAnime: true, key: "zoryva_anime", useSandbox: false },
    { name: "Vidy", isAnime: true, key: "vidy_anime", useSandbox: false },
    { name: "Vidly (Sub)", isAnime: true, key: "vidly_anime_sub", useSandbox: false },
    { name: "Vidly (Dub)", isAnime: true, key: "vidly_anime_dub", useSandbox: false },
    { name: "VidSync", isAnime: true, key: "vidsync_anime", useSandbox: false },
    { name: "AniEmbed (Sub)", isAnime: true, key: "aniembed_sub", useSandbox: false },
    { name: "AniEmbed (Dub)", isAnime: true, key: "aniembed_dub", useSandbox: false },

    { name: "StreameX", key: "streamex", useSandbox: false },
    { name: "StreameX 2", key: "vidstuck", useSandbox: false },
    { name: "OllyEmbed", key: "ollyembed", useSandbox: false },
    { name: "Server2", key: "multiserver", useSandbox: true },
    { name: "VidSrc", key: "vidsrc", useSandbox: false },
    { name: "Server4", key: "server5", useSandbox: false },
    { name: "Vidpro", key: "vidpro", useSandbox: false },
    { name: "Stream", key: "cstream", useSandbox: false },
    { name: "VidRock", key: "vidking_direct", useSandbox: false },
    { name: "VidLink", key: "vidlink_standard", useSandbox: false },
    { name: "Atlantic", key: "Nhd", useSandbox: false },
    { name: "Peachify", key: "modern", useSandbox: false },
    { name: "Scape", key: "screenscape", useSandbox: false },
    { name: "Modiplay", key: "modiplay", useSandbox: false },
    { name: "Smart", key: "smart", useSandbox: false },
    { name: "VidNest", key: "vidnest_standard", useSandbox: false },
    { name: "NontonGo", key: "nontongo", useSandbox: false },
    { name: "Api1", key: "Multi_server", useSandbox: false },
    { name: "Multilang", key: "Multi_lang", useSandbox: false },
    { name: "Premium", key: "Premium", useSandbox: false },
    { name: "MovieApi", key: "MoviesApi", useSandbox: false },
    { name: "EmbedApi", key: "EmbedApi", useSandbox: false },
    { name: "Vidplay", key: "Vidplay", useSandbox: false },
    { name: "NextGen", key: "NextGen", useSandbox: false },
    { name: "VidSync", key: "Vidsync_Movie", useSandbox: false },
    { name: "FilmU", key: "FilmU_Movie", useSandbox: false },
    { name: "Vidcore", key: "vidcore", useSandbox: false },
    { name: "ApiPlayer", key: "Apiplayer", useSandbox: false },
    { name: "CinemaOS", key: "cinemaos", useSandbox: false },
    { name: "VidUp", key: "vidup", useSandbox: false },
    { name: "2Embed", key: "2embed", useSandbox: false },
    { name: "VidBolt", key: "vidbolt", useSandbox: false },
    { name: "Zoryva", key: "zoryva", useSandbox: false },
    { name: "VidSrc To", key: "vedantu", useSandbox: false },
    { name: "VidApi", key: "vidapi", useSandbox: false },
    { name: "EmbedMaster", key: "embedmaster", useSandbox: false },
    { name: "CineSrc", key: "cinesrc", useSandbox: false },
    { name: "Videm", key: "videm", useSandbox: false },
    { name: "Vidy", key: "vidy", useSandbox: false },
];

async function fetchAnilistId(title, season = 1) {

    const searchQuery = season > 1 ? `${title} Season ${season}` : title;

    const query = `
    query ($search: String) {
      Media (search: $search, type: ANIME, sort: SEARCH_MATCH) {
        id
        title {
          romaji
          english
        }
      }
    }
    `;

    try {
        const response = await fetch('https://graphql.anilist.co', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                query: query,
                variables: { search: searchQuery }
            })
        });

        const data = await response.json();
        if (data.data && data.data.Media) {
            console.log(`[Anilist] Found ID: ${data.data.Media.id} for "${searchQuery}"`);
            return data.data.Media.id;
        }
    } catch (e) {
        console.error("[Anilist] Fetch Failed:", e);
    }
    return null;
}

document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    applyTheme();

    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    const id = params.get('id');

    if (type && id) {
        openPlayer(id, type, true);
    } else {
        router('home');
    }

    populateSettingsAPI().catch(error => {
        console.error("Settings API Error:", error);
        addFallbackSettings();
    });

    initSessionAds();
});

window.addEventListener('popstate', (event) => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    const id = params.get('id');

    if (type && id) {
        openPlayer(id, type, true);
    } else {
        restoreLastState();
    }
});

function toggleLib(key, id, type, title, poster) {
    let list = getLib(key);

    if (list.find(i => i.id == id)) {
        list = list.filter(i => i.id != id);
        if (key === 'watchlist') showToast("Removed from Watchlist");
    } else {
        list.unshift({ id, type, title, poster, savedAt: Date.now() });
        if (key === 'watchlist') showToast("Saved to Watchlist");
    }
    saveLib(key, list);
}

async function renderLibrary(containerId, key) {
    const container = document.getElementById(containerId);
    if (!container) return;

    showSkeletons(containerId, 6);

    let list = getLib(key) || [];

    if (key === 'history') {
        list = [...list].reverse();
    }

    renderGrid(list, containerId, null);
}

async function populateSettingsAPI() {
    const langSelect = document.getElementById('set-lang');
    const regionSelect = document.getElementById('set-region');
    if (!langSelect || !regionSelect) return;
    const langs = await fetchAPI('/configuration/languages');
    if (Array.isArray(langs)) {
        langs.sort((a, b) => a.english_name.localeCompare(b.english_name));
        langSelect.innerHTML = '';
        langs.forEach(l => {
            const opt = document.createElement('option');
            opt.value = l.iso_639_1;
            opt.innerText = l.english_name;
            langSelect.appendChild(opt);
        });
    }
    const countries = await fetchAPI('/configuration/countries');
    if (Array.isArray(countries)) {
        countries.sort((a, b) => a.english_name.localeCompare(b.english_name));
        regionSelect.innerHTML = '';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.iso_3166_1;
            opt.innerText = c.english_name;
            regionSelect.appendChild(opt);
        });
    }
    langSelect.value = appSettings.lang || 'en';
    regionSelect.value = appSettings.region || 'IN';
}

function addFallbackSettings() {
    const langSelect = document.getElementById('set-lang');
    if (langSelect) langSelect.innerHTML = '<option value="en">English</option>';
    const regionSelect = document.getElementById('set-region');
    if (regionSelect) regionSelect.innerHTML = '<option value="IN">India</option><option value="US">USA</option>';
}

function loadSettings() {
    const saved = localStorage.getItem('streamex_settings');
    if (saved) appSettings = JSON.parse(saved);
    const themeEl = document.getElementById('set-theme');
    if (themeEl) themeEl.value = appSettings.theme;
    const adultEl = document.getElementById('set-adult');
    if (adultEl) adultEl.value = appSettings.adult;
}

function saveSettings() {
    appSettings.theme = document.getElementById('set-theme').value;
    appSettings.lang = document.getElementById('set-lang').value;
    appSettings.region = document.getElementById('set-region').value;
    appSettings.adult = document.getElementById('set-adult').value;
    localStorage.setItem('streamex_settings', JSON.stringify(appSettings));
    location.reload();
}

function applyTheme() {
    if (appSettings.theme === 'light') document.body.classList.add('light-mode');
    else document.body.classList.remove('light-mode');
}

function router(viewName) {

    if (window.location.search.length > 0) {
        window.history.pushState({}, '', window.location.pathname);
    }

    if (viewName !== 'player') {
        navState.view = viewName;
        if (viewName !== 'movies' && viewName !== 'mobile-search' && viewName !== 'search') {
            navState.query = null;
        }
    }

    if (viewName !== 'search' && viewName !== 'mobile-search' && viewName !== 'player') {
        const desktopSearch = document.querySelector('.search-input:not(#mobile-search-input)');
        if (desktopSearch) desktopSearch.value = '';
    }

    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.remove('active');

        if (el.getAttribute('onclick') && el.getAttribute('onclick').includes(`router('${viewName}')`)) {
            el.classList.add('active');
        }
    });

    document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));

    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.b-nav-item').forEach(el => el.classList.remove('active'));

    if (viewName !== 'player') {
        document.body.classList.remove('player-active');
        document.getElementById('iframe-box').innerHTML = '';
    }

    if (viewName === 'home') {
        document.querySelectorAll('.b-nav-item')[0]?.classList.add('active');
        loadHome();
    } else if (viewName === 'mobile-search') {
        document.querySelectorAll('.b-nav-item')[1]?.classList.add('active');
    } else {
        document.querySelectorAll('.b-nav-item')[2]?.classList.add('active');
        document.querySelector('.main-content').scrollTop = 0;
        if (viewName === 'movies') loadMoviesPage();
        if (viewName === 'tv') loadTVPage();
        if (viewName === 'anime') loadAnimePage();
        if (viewName === 'watchlist') renderLibrary('watchlist-grid', 'watchlist');
        if (viewName === 'history') renderLibrary('history-grid', 'history');
    }
}

async function fetchAPI(endpoint) {

    if (prefetchedData[endpoint]) {
        return prefetchedData[endpoint];
    }

    const cacheKey = 'tmdb_' + endpoint;
    const cachedStr = sessionStorage.getItem(cacheKey);
    if (cachedStr) {
        const cachedData = JSON.parse(cachedStr);
        prefetchedData[endpoint] = cachedData;
        return cachedData;
    }

    const res = await fetch(
        `https://streamex-proxy.snahasishdey141.workers.dev/?endpoint=${encodeURIComponent(endpoint)}`
    );
    const data = await res.json();

    prefetchedData[endpoint] = data;
    try {
        sessionStorage.setItem(cacheKey, JSON.stringify(data));
    } catch (e) {
        console.warn("Session storage full");
    }

    return data;
}

async function refreshHomeHistory() {
    const continueSection = document.getElementById('continue-watching-section');
    if (!continueSection) return;

    let historyList = getLib('history') || [];

    if (historyList.length > 0) {
        historyList.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));

        continueSection.style.display = 'block';
        renderGrid(historyList.slice(0, 4), 'home-history');
    } else {
        continueSection.style.display = 'none';
    }
}

async function loadHome() {
    showSkeletons('hero-slider', 1); showSkeletons('home-bollywood', 6); showSkeletons('home-hollywood', 6); showSkeletons('home-tv', 6);
    const continueSection = document.getElementById('continue-watching-section');
    if (continueSection) { continueSection.style.display = 'block'; showSkeletons('home-history', 4); }
    const today = new Date().toISOString().split('T')[0];
    const currentRegion = appSettings.region || 'IN';
    const regionSelect = document.getElementById('set-region');
    let regionName = "Local";
    if (regionSelect && regionSelect.selectedIndex > -1) regionName = regionSelect.options[regionSelect.selectedIndex].text;
    const titleEl = document.getElementById('local-title');
    if (titleEl) titleEl.innerText = `Latest ${regionName} Movies`;
    const hTitle = document.getElementById('hollywood-title');
    if (hTitle) hTitle.innerText = (currentRegion !== 'US') ? "Latest Hollywood" : "Trending Worldwide";
    let localQuery;

    if (currentRegion === "IN") {

        localQuery = `/discover/movie?with_original_language=hi&primary_release_date.lte=${today}&sort_by=primary_release_date.desc&vote_count.gte=5`;
    } else {

        localQuery = `/discover/movie?with_origin_country=${currentRegion}&primary_release_date.lte=${today}&sort_by=primary_release_date.desc&vote_count.gte=5`;
    }
    const hollyQuery = currentRegion !== 'US' ? `/discover/movie?with_origin_country=US&primary_release_date.lte=${today}&sort_by=primary_release_date.desc&vote_count.gte=5` : '/movie/trending/week';

    try {
        const trending = await fetchAPI('/trending/all/week');
        let slides = [];
        if (trending && trending.results) {
            slides = trending.results.filter(item => item.backdrop_path).slice(0, 5);
        }
        renderSlider(slides);
    } catch (error) {
        console.error("Slider Load Error:", error);
    }

    try {
        const [localMovies, hollyData, tvShows] = await Promise.all([
            fetchAPI(localQuery),
            fetchAPI(hollyQuery),
            fetchAPI('/trending/tv/week')
        ]);

        renderGrid(localMovies ? localMovies.results : [], 'home-bollywood');
        renderGrid(hollyData ? hollyData.results : [], 'home-hollywood');
        renderGrid(tvShows ? tvShows.results : [], 'home-tv', 'tv');

        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                prefetchEndpoint('/movie/popular');
                prefetchEndpoint('/tv/top_rated');
                prefetchEndpoint('/discover/tv?with_genres=16&with_origin_country=JP');
            });
        } else {
            setTimeout(() => {
                prefetchEndpoint('/movie/popular');
                prefetchEndpoint('/tv/top_rated');
                prefetchEndpoint('/discover/tv?with_genres=16&with_origin_country=JP');
            }, 2000);
        }
    } catch (error) {
        console.error("Home Data Load Error:", error);
    }
    await refreshHomeHistory();
}

function renderSlider(items) {
    const container = document.getElementById('hero-slider');
    if (!container) return;
    container.innerHTML = '';

    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'hero-dots';

    items.forEach((item, index) => {
        if (!item) return;
        const type = item.media_type || (item.name ? 'tv' : 'movie');
        const title = item.title || item.name;
        const dateStr = item.release_date || item.first_air_date || '';
        const year = dateStr ? dateStr.substring(0, 4) : '2026';
        const rating = item.vote_average ? item.vote_average.toFixed(1) : '8.6';
        const activeClass = index === 0 ? 'active' : '';
        let bg = '';
        if (item.backdrop_path) {
            bg = `https://wsrv.nl/?url=image.tmdb.org/t/p/w1280${item.backdrop_path}&output=webp`;

            if (index === 0) {
                const link = document.createElement('link');
                link.rel = 'preload';
                link.as = 'image';
                link.href = bg;
                link.imageSrcset = `${bg}`;
                link.setAttribute('fetchpriority', 'high');
                document.head.appendChild(link);
            }
        }

        const safeTitle = (title || '').replace(/'/g, "\\'");
        const safePoster = (item.poster_path || '');

        const slide = document.createElement('div');
        slide.className = `slide ${activeClass}`;
        slide.style.backgroundImage = `url(${bg})`;
        slide.innerHTML = `
            <div class="hero-content">
                <div class="hero-badges-row">
                    <span class="hero-pill-rating"><i class="fas fa-star"></i> ${rating}</span>
                    <span class="hero-pill-meta">${year}</span>
                    <span class="hero-pill-meta">${type === 'tv' ? 'TV Series' : 'Movie'}</span>
                </div>
                <h2 class="hero-title">${title}</h2>
                <p class="hero-desc">${item.overview || 'Stream this title in high definition with ultra-fast servers and ad-shield protection.'}</p>
                <div class="hero-actions">
                    <button class="btn btn-primary" onclick="openPlayer('${item.id}', '${type}')">
                        <i class="fas fa-play"></i> Watch Now
                    </button>
                    <button class="btn btn-glass" onclick="toggleLib('watchlist', '${item.id}', '${type}', '${safeTitle}', '${safePoster}')">
                        <i class="far fa-heart"></i> Watchlist
                    </button>
                </div>
            </div>
        `;
        container.appendChild(slide);

        const dot = document.createElement('div');
        dot.className = `hero-dot ${index === 0 ? 'active' : ''}`;
        dot.onclick = () => {
            goToSlide(index);
        };
        dotsContainer.appendChild(dot);
    });

    container.appendChild(dotsContainer);

    if (slideInterval) clearInterval(slideInterval);
    const slides = container.querySelectorAll('.slide');
    const dots = container.querySelectorAll('.hero-dot');
    currentSlide = 0;

    function goToSlide(newIdx) {
        if (!slides.length) return;
        slides[currentSlide]?.classList.remove('active');
        dots[currentSlide]?.classList.remove('active');
        currentSlide = (newIdx + slides.length) % slides.length;
        slides[currentSlide]?.classList.add('active');
        dots[currentSlide]?.classList.add('active');
    }
    window.goToSlide = goToSlide;

    slideInterval = setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 6000);
}

async function loadMoviesPage() { showSkeletons('movies-popular', 6); showSkeletons('movies-top', 6); showSkeletons('movies-action', 6); const [popular, topRated, action] = await Promise.all([fetchAPI('/movie/popular'), fetchAPI('/movie/top_rated'), fetchAPI('/discover/movie?with_genres=28')]); renderGrid(popular.results, 'movies-popular', 'movie'); renderGrid(topRated.results, 'movies-top', 'movie'); renderGrid(action.results, 'movies-action', 'movie'); }
async function loadTVPage() { showSkeletons('tv-airing', 6); showSkeletons('tv-top', 6); const [trending, popular] = await Promise.all([fetchAPI('/tv/on_the_air'), fetchAPI('/tv/top_rated')]); renderGrid(trending.results, 'tv-airing', 'tv'); renderGrid(popular.results, 'tv-top', 'tv'); }
async function loadAnimePage() { showSkeletons('anime-trending', 6); showSkeletons('anime-popular', 6); const [trending, popular] = await Promise.all([fetchAPI('/discover/tv?with_genres=16&with_origin_country=JP&sort_by=popularity.desc'), fetchAPI('/discover/tv?with_genres=16&with_origin_country=JP&sort_by=vote_count.desc')]); renderGrid(trending.results, 'anime-trending', 'tv'); renderGrid(popular.results, 'anime-popular', 'tv'); }

function renderGrid(items, containerId, forceType) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    if (!items || items.length === 0) {
        container.innerHTML =
            '<div style="color:var(--text-muted); padding:30px; font-size:14px;">No content found in this category.</div>';
        return;
    }

    let visibleCount = 20;
    let currentIndex = 0;

    function renderBatch() {
        const slice = items.slice(currentIndex, currentIndex + visibleCount);

        slice.forEach(item => {
            const posterPath = item.poster_path || item.poster;
            if (!posterPath) return;

            const type =
                item.type ||
                forceType ||
                item.media_type ||
                (item.name ? "tv" : "movie");

            const title = item.title || item.name;
            const dateStr = item.release_date || item.first_air_date || "";
            const year = dateStr ? dateStr.substring(0, 4) : "";

            const card = document.createElement("div");
            card.className = "media-card";
            card.onclick = () => openPlayer(item.id, type);

            const ratingVal = item.vote_average ? item.vote_average.toFixed(1) : "";
            const ratingTag = ratingVal
                ? `<div class="card-rating">${ratingVal}</div>`
                : "";

            const isExternal = posterPath.startsWith("http");

            const imgUrlSmall = isExternal ? posterPath : `https://wsrv.nl/?url=image.tmdb.org/t/p/w185${posterPath}&output=webp&q=70`;
            const imgUrlMedium = isExternal ? posterPath : `https://wsrv.nl/?url=image.tmdb.org/t/p/w342${posterPath}&output=webp&q=70`;

            card.innerHTML = `
        <div class="poster">
          <img
            src="${imgUrlSmall}"
            srcset="${imgUrlSmall} 185w, ${imgUrlMedium} 342w"
            sizes="(max-width: 768px) 110px, 160px"
            loading="lazy"
            alt="${title}"
            onerror="this.style.display='none'">
          ${ratingTag}
          <div class="card-quality-badge">${type === 'tv' ? 'TV' : '4K'}</div>
          <div class="hover-overlay">
            <div class="play-icon"><i class="fas fa-play"></i></div>
          </div>
        </div>
        <div class="media-title">${title}</div>
        <div class="media-year">${year} ${type === "tv" ? "• TV Series" : "• Movie"}</div>
      `;

            container.appendChild(card);
        });

        currentIndex += visibleCount;
    }

    renderBatch();

    if (activeScrollHandlers[containerId]) {
        window.removeEventListener("scroll", activeScrollHandlers[containerId]);
    }

    function handleScroll() {

        if (container.closest('.page-view')?.classList.contains('active') || containerId === 'search-res' || containerId === 'mobile-search-results') {
            if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 400) {

                if (currentIndex >= items.length) {
                    window.removeEventListener("scroll", handleScroll);
                    delete activeScrollHandlers[containerId];
                    return;
                }
                renderBatch();
            }
        }
    }
    activeScrollHandlers[containerId] = handleScroll;
    window.addEventListener("scroll", handleScroll, { passive: true });
}

async function openPlayer(id, type, skipPush = false) {

    let preferredServer = -1;

    playerState = { id, type, season: 1, episode: 1, anilistId: null, isAnime: false };

    let savedState = getLib('history')?.find(i => i.id == id);

    if (savedState) {
        if (type === 'tv') {
            playerState.season = savedState.season || 1;
            playerState.episode = savedState.episode || 1;
            if (playerState.season > 1 || playerState.episode > 1) {
                showToast(`Resumed: S${playerState.season} E${playerState.episode}`, 'info');
            }
        }
        if (savedState.serverIdx !== undefined) {
            preferredServer = savedState.serverIdx;
        }
    }

    if (!document.getElementById('view-player').classList.contains('active')) {

    }

    document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
    document.getElementById('view-player').classList.add('active');
    document.body.classList.add('player-active');
    window.scrollTo(0, 0);
    const mainContent = document.querySelector('.main-content');
    if (mainContent) mainContent.scrollTop = 0;

    if (!skipPush) {
        const newUrl = `?type=${type}&id=${id}`;
        window.history.pushState({ path: newUrl }, '', newUrl);
    }
    document.getElementById('iframe-box').innerHTML = '<div style="display:flex; height:100%; align-items:center; justify-content:center;"><i class="fas fa-spinner fa-spin" style="font-size:40px;"></i></div>';

    const data = await fetchAPI(`/${type}/${id}`);

    const title = data.title || data.name;
    const desc = data.overview;
    const poster = data.poster_path ? IMG_URL + data.poster_path : '';

    const isTV = type === 'tv';

    const isAnime =
        isTV &&
        (

            (data.origin_country && data.origin_country.includes('JP')) ||

            data.original_language === 'ja'
        ) &&

        (data.genres && data.genres.some(g => g.id === 16));

    playerState.title = title;
    playerState.poster = poster;
    playerState.isAnime = isAnime;

    if (preferredServer === -1) {
        preferredServer = servers.findIndex(s => !!s.isAnime === isAnime);

        if (preferredServer === -1) {

            if (!isAnime) preferredServer = servers.findIndex(s => !s.isAnime);

            else preferredServer = servers.findIndex(s => s.isAnime);

            if (preferredServer === -1) preferredServer = 0;
        }
    }

    if (isAnime) {
        const targetSeason = playerState.season || 1;
        const anilistId = await fetchAnilistId(title, targetSeason);
        if (anilistId) {
            playerState.anilistId = anilistId;
        }
    }

    const year = (data.release_date || data.first_air_date || '').substring(0, 4);
    const genres = data.genres ? data.genres.map(g => g.name).slice(0, 2).join(', ') : '';
    const rating = data.vote_average ? data.vote_average.toFixed(1) : 'N/A';

    const rightPanel = document.getElementById('episode-panel');
    const bottomDetails = document.querySelector('.media-details-box');
    if (rightPanel) {
        rightPanel.innerHTML = '';
        rightPanel.classList.toggle('movie-mode', type === 'movie');
    }
    if (bottomDetails) bottomDetails.innerHTML = '';

    if (type === 'movie') {
        if (rightPanel) {
            rightPanel.style.display = 'flex';
            const status = data.status || "Released";
            const studio = (data.production_companies && data.production_companies.length > 0) ? data.production_companies[0].name : "Unknown";
            const date = data.release_date || "N/A";

            rightPanel.innerHTML = `
                <div class="movie-sidebar">
                    <div class="movie-sidebar-header">
                        <img src="${poster}" class="sidebar-poster" alt="${title}">
                        <div class="sidebar-meta-info">
                            <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${status}</span></div>
                            <div class="meta-item"><span class="meta-label">Production</span><span class="meta-value">${studio}</span></div>
                            <div class="meta-item"><span class="meta-label">Aired</span><span class="meta-value">${date}</span></div>
                        </div>
                    </div>
                    <div class="movie-sidebar-body">
                        <h1>${title}</h1>
                        <div class="sidebar-badges">
                            <span class="badge-year">${year}</span>
                            <span class="badge-rating">${rating}</span>
                        </div>
                        <div class="sidebar-buttons">
                            <button class="s-btn s-btn-red" id="watchlist-btn-movie"><i class="far fa-heart"></i> Watchlist </button>
                            <button class="s-btn s-btn-green" onclick="downloadContent()"><i class="fas fa-download"></i> Download</button>
                            <button onclick="shareContent('${title.replace(/'/g, "\\'")}')" class="s-btn s-btn-gray"><i class="fas fa-share-alt"></i> Share</button>
                        </div>
                        <div class="sidebar-desc">${desc}</div>
                    </div>
                </div>
            `;
        }
        setTimeout(() => setupWatchlistBtn(id, 'watchlist-btn-movie', type, title, data.poster_path), 0);

    } else {
        if (rightPanel) {
            rightPanel.style.display = 'flex';
            rightPanel.innerHTML = `
                <div class="ep-header">
                    <select id="season-select" onchange="loadSeason(this.value)"></select>
                    <div class="view-toggles">
                        <i class="fas fa-list active" onclick="setEpView('list')"></i>
                        <i class="fas fa-th-large" onclick="setEpView('grid')"></i>
                    </div>
                </div>
                <div id="episode-list-box" class="ep-container list-view"></div>
            `;
        }
        if (bottomDetails) {

            const tvStatus = data.status || "Airing";
            const tvNetwork = (data.networks && data.networks.length > 0) ? data.networks[0].name : "Unknown";
            const tvDate = data.first_air_date || "N/A";

            bottomDetails.innerHTML = `
                <div class="movie-sidebar tv-details-card">
                    <div class="movie-sidebar-header">
                        <img src="${poster}" class="sidebar-poster" alt="${title}">
                        <div class="sidebar-meta-info">
                            <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${tvStatus}</span></div>
                            <div class="meta-item"><span class="meta-label">Network</span><span class="meta-value">${tvNetwork}</span></div>
                            <div class="meta-item"><span class="meta-label">Aired</span><span class="meta-value">${tvDate}</span></div>
                        </div>
                    </div>
                    <div class="movie-sidebar-body">
                        <h1 style="margin-top: 15px;">${title}</h1>
                        <div class="sidebar-badges">
                            <span class="badge-year">${year}</span>
                            <span class="badge-rating">${rating}</span>
                            <span style="font-size: 13px; color: var(--text-muted); margin-left: 5px;">${genres}</span>
                        </div>
                        <div class="sidebar-buttons">
                            <button class="s-btn s-btn-red" id="watchlist-btn-tv"><i class="far fa-heart"></i> Watchlist </button>
                            <button class="s-btn s-btn-green" onclick="downloadContent()"><i class="fas fa-download"></i> Download</button>
                            <button onclick="shareContent('${title.replace(/'/g, "\\'")}')" class="s-btn s-btn-gray"><i class="fas fa-share-alt"></i> Share</button>
                        </div>
                        <div class="sidebar-desc">${desc}</div>
                    </div>
                </div>
            `;
        }
        setTimeout(() => setupWatchlistBtn(id, 'watchlist-btn-tv', type, title, data.poster_path), 0);

        const sSelect = document.getElementById('season-select');
        if (sSelect && data.seasons) {
            sSelect.innerHTML = '';
            data.seasons.forEach(s => {
                if (s.season_number > 0) {
                    const opt = document.createElement('option');
                    opt.value = s.season_number;
                    opt.innerText = s.name;
                    sSelect.appendChild(opt);
                }
            });
            sSelect.value = playerState.season;
        }

        await loadSeason(playerState.season);
        setTimeout(() => {
            const activeEp = document.querySelector('.ep-item.active');
            const box = document.getElementById('episode-list-box');
            if (activeEp && box) {
                const epTop = activeEp.getBoundingClientRect().top;
                const boxTop = box.getBoundingClientRect().top;
                box.scrollTo({
                    top: box.scrollTop + (epTop - boxTop) - (box.clientHeight / 2) + (activeEp.clientHeight / 2),
                    behavior: 'smooth'
                });
            }
        }, 300);
    }

    renderServers(preferredServer);
    loadVideo(preferredServer);

    try {
        const recContainer = document.getElementById('player-recommendations');

        if (recContainer) {
            recContainer.innerHTML =
                '<div style="padding:20px; text-align:center;"><i class="fas fa-spinner fa-spin"></i> Loading recommendations...</div>';
        }

        let recs = await fetchAPI(`/${type}/${id}/recommendations`);

        if (!recs || !recs.results || recs.results.length === 0) {
            recs = await fetchAPI(`/${type}/${id}/similar`);
        }

        if (recs && recs.results && recs.results.length > 0) {
            renderGrid(
                recs.results.filter(i => i.poster_path).slice(0, 12),
                'player-recommendations',
                type
            );
        } else {
            if (recContainer) {
                recContainer.innerHTML =
                    '<div style="color:#666; padding:20px;">No recommendations available.</div>';
            }
        }

    } catch (e) {
        console.error("Recommendations Error:", e);
    }

    window.scrollTo(0, 0);
    const finalMainContent = document.querySelector('.main-content');
    if (finalMainContent) finalMainContent.scrollTop = 0;

}

function setupWatchlistBtn(id, btnId, type, title, poster) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    updateWatchlistBtnStyles(id, btnId);
    btn.onclick = () => {
        toggleLib('watchlist', id, type, title, poster);
        setTimeout(() => updateWatchlistBtnStyles(id, btnId), 200);
    };
}

async function updateWatchlistBtnStyles(id, btnId) {
    const btn = document.getElementById(btnId);
    if (!btn) return;

    const watchlist = getLib('watchlist') || [];
    const exists = watchlist.find(i => i.id == id);

    if (exists) {
        btn.innerHTML = '<i class="fas fa-check"></i> Added';

        if (btn.classList.contains('s-btn')) {
            btn.classList.remove('s-btn-red');
            btn.classList.add('s-btn-gray');
        } else if (btn.classList.contains('btn-primary')) {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-glass');
        }
    } else {
        btn.innerHTML = '<i class="far fa-heart"></i> Watchlist';

        if (btn.classList.contains('s-btn')) {
            btn.classList.remove('s-btn-gray');
            btn.classList.add('s-btn-red');
        } else if (btn.classList.contains('btn-glass')) {
            btn.classList.remove('btn-glass');
            btn.classList.add('btn-primary');
        }
    }
}

function shareContent(title) {
    if (navigator.share) { navigator.share({ title: 'Watch on StreameX', text: `Check out "${title}" on StreameX!`, url: window.location.href }).catch(console.error); }
    else { navigator.clipboard.writeText(window.location.href); showToast('Link copied!'); }
}

async function loadSeason(seasonNum) {
    playerState.season = seasonNum;
    const box = document.getElementById('episode-list-box');
    if (box) box.innerHTML = '<div style="padding:20px; text-align:center;"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';

    if (playerState.isAnime) {

        const newAnilistId = await fetchAnilistId(playerState.title, seasonNum);
        if (newAnilistId) {
            playerState.anilistId = newAnilistId;

            const iframeBox = document.getElementById('iframe-box');
            if (iframeBox && iframeBox.innerHTML.includes('iframe')) {
                const currentServerBtn = document.querySelector('.server-btn.active');
                const fallbackIdx = servers.findIndex(s => !!s.isAnime === playerState.isAnime);
                const serverIdx = currentServerBtn ? parseInt(currentServerBtn.dataset.index) : (fallbackIdx !== -1 ? fallbackIdx : 0);

                if (servers[serverIdx].isAnime) loadVideo(serverIdx);
            }
        }
    }

    const data = await fetchAPI(`/tv/${playerState.id}/season/${seasonNum}`);
    seasonData = data.episodes || [];
    renderEpisodeList();
}

function setEpView(view) {
    episodeView = view;
    document.querySelector('.fa-list')?.classList.toggle('active', view === 'list');
    document.querySelector('.fa-th-large')?.classList.toggle('active', view === 'grid');
    const box = document.getElementById('episode-list-box');
    if (box) box.className = `ep-container ${view}-view`;
    renderEpisodeList();
}

function renderEpisodeList() {
    const box = document.getElementById('episode-list-box');
    if (!box) return;
    box.innerHTML = '';
    if (!seasonData.length) { box.innerHTML = '<div style="padding:10px; color:#666;">No episodes found.</div>'; return; }
    seasonData.forEach(ep => {
        const div = document.createElement('div');
        div.className = `ep-item ${ep.episode_number == playerState.episode ? 'active' : ''}`;
        div.onclick = () => {
            playerState.episode = ep.episode_number;
            renderEpisodeList();

            const currentServerBtn = document.querySelector('.server-btn.active');
            const fallbackIdx = servers.findIndex(s => !!s.isAnime === playerState.isAnime);
            const serverIdx = currentServerBtn ? parseInt(currentServerBtn.dataset.index) : (fallbackIdx !== -1 ? fallbackIdx : 0);
            loadVideo(serverIdx);
        };

        const imgUrl = ep.still_path ? `https://wsrv.nl/?url=image.tmdb.org/t/p/w185${ep.still_path}&output=webp` : '';
        if (episodeView === 'list') {
            div.innerHTML = `<div class="ep-number">${ep.episode_number}</div><div class="ep-info"><div class="ep-title">${ep.name}</div></div>`;
        } else {
            div.innerHTML = `<div class="ep-thumb">${imgUrl ? `<img src="${imgUrl}" loading="lazy">` : '<div style="width:100%;height:100%;background:#222;"></div>'}</div><div class="ep-info"><div class="ep-title"><span style="color:var(--accent); font-weight:bold;">${ep.episode_number}.</span> ${ep.name}</div></div>`;
        }
        box.appendChild(div);
    });
}

function closePlayer() {
    restoreLastState();
}

function renderServers(activeIdx = -1) {
    const list = document.getElementById('server-list');
    if (!list) return;
    list.innerHTML = '';

    let primaryServers = [];
    let fallbackServers = [];
    let firstVisibleIndex = -1;

    servers.forEach((srv, idx) => {
        if (!playerState.isAnime) {

            if (!srv.isAnime) primaryServers.push({ srv, idx });
        } else {

            if (srv.isAnime) {
                primaryServers.push({ srv, idx });
            } else {
                fallbackServers.push({ srv, idx });
            }
        }
    });

    if (primaryServers.length > 0) {
        firstVisibleIndex = primaryServers[0].idx;
    } else if (fallbackServers.length > 0) {
        firstVisibleIndex = fallbackServers[0].idx;
    }

    function renderServerBlock(group, titleText) {
        if (group.length === 0) return;

        if (titleText) {
            const title = document.createElement('div');
            title.innerHTML = titleText;

            title.style.gridColumn = '1 / -1';
            title.style.color = 'var(--text-muted)';
            title.style.fontSize = '12px';
            title.style.fontWeight = '600';
            title.style.textTransform = 'uppercase';
            title.style.marginTop = '10px';
            title.style.marginBottom = '5px';
            title.style.borderBottom = '1px solid var(--border-color)';
            title.style.paddingBottom = '5px';
            list.appendChild(title);
        }

        group.forEach(item => {
            const { srv, idx } = item;
            const btn = document.createElement('div');
            const isActive = (activeIdx !== -1) ? (idx === activeIdx) : (idx === firstVisibleIndex);

            btn.className = `server-btn ${isActive ? 'active' : ''}`;
            btn.dataset.index = idx;
            btn.innerHTML = `<i class="fas fa-play"></i> ${srv.name}`;

            btn.onclick = () => {
                document.querySelectorAll('.server-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                loadVideo(idx);
            }
            list.appendChild(btn);
        });
    }

    if (!playerState.isAnime) {

        renderServerBlock(primaryServers, null);
    } else {

        renderServerBlock(primaryServers, '<i class="fas fa-dragon"></i> Dedicated Anime Servers');
        renderServerBlock(fallbackServers, '<i class="fas fa-film"></i> Fallback Movie Servers');
    }

    if (primaryServers.length === 0 && fallbackServers.length === 0) {
        list.innerHTML = '<div style="color:#fff; padding:10px; grid-column: 1 / -1;">No compatible servers found.</div>';
    }
}

async function loadVideo(serverIdx) {
    const iframeBox = document.getElementById('iframe-box');

    if (!playerState) playerState = { season: 1, episode: 1 };

    iframeBox.innerHTML = `
        <div style="display:flex; height:100%; width:100%; align-items:center; justify-content:center; flex-direction:column; color:#fff; background:#000;">
            <i class="fas fa-circle-notch fa-spin" style="font-size:40px; margin-bottom:15px; color:var(--accent);"></i>
            <div style="font-family:sans-serif; font-size:14px; opacity:0.8;">Securing Connection...</div>
        </div>
    `;

    updateHistory(serverIdx);

    const srv = servers[serverIdx];

    if (!srv) {
        iframeBox.innerHTML = '<div style="color:red; padding:20px;">Error: Server not found.</div>';
        return;
    }

    let targetId = playerState.id;

    if (srv.isAnime) {
        if (playerState.anilistId) {
            targetId = playerState.anilistId;
        } else {

            iframeBox.innerHTML = '<div style="text-align:center; padding:20px; color:#ff4444;">Error: Anime ID missing. Please refresh the page.</div>';
            return;
        }
    }

    try {

        const tokenUrl = `${WORKER_URL}/token?server=${srv.key}&id=${targetId}`;
        const response = await fetch(tokenUrl);

        if (!response.ok) throw new Error("Failed to generate security token");

        const data = await response.json();
        if (!data.token) throw new Error("Invalid token received");

        const playUrl = new URL(`${WORKER_URL}/play`);
        playUrl.searchParams.set('server', srv.key);
        playUrl.searchParams.set('id', targetId);
        playUrl.searchParams.set('token', data.token);

        if (playerState.type) playUrl.searchParams.set('type', playerState.type);
        if (playerState.season) playUrl.searchParams.set('season', playerState.season);
        if (playerState.episode) playUrl.searchParams.set('episode', playerState.episode);

        let sandboxAttr = "";
        if (srv.useSandbox === true) {
            sandboxAttr = `sandbox="allow-scripts allow-same-origin allow-presentation"`;
        }

        iframeBox.innerHTML = `<iframe src="${playUrl.toString()}" frameborder="0" allowfullscreen allow="autoplay; encrypted-media" ${sandboxAttr} style="width:100%; height:100%;"></iframe>`;

    } catch (error) {
        console.error("Video Load Error:", error);
        iframeBox.innerHTML = `
            <div style="text-align:center; padding:20px; color:#ff4444; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%;">
                <i class="fas fa-exclamation-triangle" style="font-size:30px; margin-bottom:10px;"></i>
                <div>Stream Error: ${error.message}</div>
                <div style="font-size:12px; margin-top:5px; opacity:0.7;">Try selecting a different server.</div>
            </div>
        `;
    }
}

function getLib(key) { return JSON.parse(localStorage.getItem('streamex_' + key)) || []; }
function saveLib(key, data) { localStorage.setItem('streamex_' + key, JSON.stringify(data)); }
function handleSearch(e) {
    if (e.key === 'Enter') {
        const query = e.target.value;
        if (!query) return;

        performLiveSearch(query);
    }
}
function toggleMobileMenu() { document.getElementById('mobile-menu-overlay')?.classList.toggle('active'); }
function openMobileSearch() { document.getElementById('mobile-menu-overlay')?.classList.remove('active'); router('mobile-search'); setTimeout(() => { document.getElementById('mobile-search-input')?.focus(); }, 100); }
function clearData(key) { if (confirm('Are you sure?')) { localStorage.removeItem('streamex_' + key); location.reload(); } }
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) { container = document.createElement('div'); container.className = 'toast-container'; document.body.appendChild(container); }
    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = type === 'success' ? '<i class="fas fa-check-circle" style="color:#4caf50;"></i>' : '<i class="fas fa-info-circle" style="color:#2196f3;"></i>';
    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); if (container.children.length === 0) container.remove(); }, 3000);
}
function showSkeletons(containerId, count = 6) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < count; i++) { container.innerHTML += `<div class="media-card sk-card"><div class="poster skeleton sk-poster"></div><div class="skeleton sk-text"></div><div class="skeleton sk-meta"></div></div>`; }
}
let searchTimer;
function handleSmartSearch(query) {
    clearTimeout(searchTimer);
    if (!query || query.trim().length === 0) {
        const mobileView = document.getElementById('view-mobile-search');
        if (mobileView && mobileView.classList.contains('active')) { document.getElementById('mobile-search-results').innerHTML = ''; }
        else { router('home'); }
        return;
    }
    if (query.length < 2) return;
    searchTimer = setTimeout(() => { performLiveSearch(query); }, 500);
}

function performLiveSearch(query) {

    navState.query = query;

    let resultContainerId = 'search-res';
    const mobileView = document.getElementById('view-mobile-search');

    if (mobileView && mobileView.classList.contains('active')) {
        resultContainerId = 'mobile-search-results';
        navState.view = 'mobile-search';
    } else {

        router('search');
        navState.query = query;
        const searchTitle = document.getElementById('search-title');
        if (searchTitle) {
            searchTitle.innerHTML = `Results for: "<span style="color:var(--accent)">${query}</span>"`;
        }
    }

    showSkeletons(resultContainerId, 6);

    fetchAPI(`/search/multi?query=${encodeURIComponent(query)}`).then(data => {
        const filtered = data.results.filter(i => i.media_type !== 'person' && i.poster_path);
        if (filtered.length === 0) {
            document.getElementById(resultContainerId).innerHTML = '<div style="color:#888; padding:20px;">No matches found. Check spelling?</div>';
        } else {
            renderGrid(filtered, resultContainerId);
        }
    });
}

function updateHistory(serverIdx) {
    const item = {
        id: playerState.id,
        type: playerState.type,
        title: playerState.title || "Unknown Title",
        poster: playerState.poster || "",
        season: playerState.season,
        episode: playerState.episode,
        serverIdx: serverIdx,
        savedAt: Date.now()
    };

    let history = getLib('history') || [];

    history = history.filter(i => i.id != item.id);

    history.unshift(item);

    if (history.length > 50) history.pop();

    saveLib('history', history);
}

const POPUNDER_SRC = 'https://aarems.org/1/afee0948864f63e68e5ef3ff2997e5d5';
const SOCIALBAR_SRC = 'https://bancadeltempoidea.org/14/72625737bd9c3a4d78318232f877453a';
const MONETAG_MULTITAG_SRC = 'https://quge5.com/88/tag.min.js';
const MONETAG_MULTITAG_ZONE = '323455';
const SMARTLINK_URLS = [
    'https://directyp.org/4/3a992fcf199c5f5b3e233c48d871f3fe',
    'https://uplcm.com/4/12478224'
];
const AD_COOLDOWN_MS = 30 * 60 * 1000;
const OVERLAY_ACTIVE_WINDOW_MS = 45 * 1000;

const nativeWindowOpen = window.open.bind(window);
const nativeAnchorClick = HTMLAnchorElement.prototype.click;
const nativeAppendChild = Node.prototype.appendChild;
let allowAppPopup = false;
let popupLocked = false;
let lastSmartlinkTs = 0;
let smartlinkIdx = 0;

function safeWindowOpen(url, target = '_blank', features = 'noopener,noreferrer') {
    allowAppPopup = true;
    try {
        return nativeWindowOpen(url, target, features);
    } finally {
        allowAppPopup = false;
    }
}

window.open = function (...args) {
    if (allowAppPopup) return nativeWindowOpen(...args);
    if (popupLocked) return null;

    popupLocked = true;
    try {
        localStorage.setItem('streamex_session_ad_ts', String(Date.now()));
    } catch (e) {}
    return nativeWindowOpen(...args);
};

HTMLAnchorElement.prototype.click = function (...args) {
    if (popupLocked && !allowAppPopup && this.target === '_blank') {
        return;
    }
    return nativeAnchorClick.apply(this, args);
};

Node.prototype.appendChild = function (child) {
    const res = nativeAppendChild.call(this, child);
    if (popupLocked && child && child.tagName === 'IFRAME') {
        try {
            if (!child.closest('#iframe-box, .ad-slot-banner, .ad-slot-native') && (!child.src || child.src === 'about:blank')) {
                if (child.contentWindow) {
                    child.contentWindow.open = () => null;
                }
            }
        } catch (e) {}
    }
    return res;
};

const KNOWN_BODY_ELEMENT_IDS = new Set([
    'mobile-menu-overlay',
    'connection-status',
    'android-app-banner'
]);

function cleanupInjectedOverlays() {
    Array.from(document.body.children).forEach((el) => {
        const tag = el.tagName;
        if (tag === 'ASIDE' || tag === 'MAIN' || tag === 'NAV' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK') return;
        if (KNOWN_BODY_ELEMENT_IDS.has(el.id) || el.classList.contains('toast-container')) return;
        el.remove();
    });
}

function appendAdScript(src, attrs = {}) {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.setAttribute('data-cfasync', 'false');
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
    document.body.appendChild(s);
    return s;
}

function initSessionAds() {
    let lastTs = 0;
    try {
        lastTs = Number(localStorage.getItem('streamex_session_ad_ts') || 0);
    } catch (e) {}

    if (lastTs && (Date.now() - lastTs) < AD_COOLDOWN_MS) {
        popupLocked = true;
        return;
    }

    try {
        localStorage.setItem('streamex_session_ad_ts', String(Date.now()));
    } catch (e) {}

    appendAdScript(POPUNDER_SRC);
    appendAdScript(MONETAG_MULTITAG_SRC, { 'data-zone': MONETAG_MULTITAG_ZONE });

    if (!document.body.classList.contains('player-active')) {
        appendAdScript(SOCIALBAR_SRC);
    }

    document.addEventListener('click', () => {
        setTimeout(() => {
            popupLocked = true;
        }, 150);
    }, { once: true, capture: true });

    setTimeout(() => {
        cleanupInjectedOverlays();
        const observer = new MutationObserver(() => cleanupInjectedOverlays());
        observer.observe(document.body, { childList: true });
    }, OVERLAY_ACTIVE_WINDOW_MS);
}

function getNextSmartlinkUrl() {
    try {
        smartlinkIdx = Number(localStorage.getItem('streamex_smartlink_idx') || smartlinkIdx);
    } catch (e) {}
    const url = SMARTLINK_URLS[smartlinkIdx % SMARTLINK_URLS.length];
    smartlinkIdx = (smartlinkIdx + 1) % SMARTLINK_URLS.length;
    try {
        localStorage.setItem('streamex_smartlink_idx', String(smartlinkIdx));
    } catch (e) {}
    return url;
}

async function downloadContent() {
    const now = Date.now();
    try {
        lastSmartlinkTs = Number(localStorage.getItem('streamex_smartlink_ts') || lastSmartlinkTs);
    } catch (e) {}

    if (!lastSmartlinkTs || (now - lastSmartlinkTs) >= AD_COOLDOWN_MS) {
        lastSmartlinkTs = now;
        try {
            localStorage.setItem('streamex_smartlink_ts', String(now));
        } catch (e) {}
        safeWindowOpen(getNextSmartlinkUrl());
        showToast("Sponsored link opened — click Download again for direct link", "info");
        return;
    }

    const { id, type, season, episode } = playerState;

    const primaryUrl = `https://zxcstream.cc/download/${type}/${id}`;

    let fallbackUrl = `https://media.trendingpie.com/?id=${id}`;

    if (type === 'tv') {
        const s = season || 1;
        const e = episode || 1;
        fallbackUrl += `&s=${s}&e=${e}`;
    }

    showToast("Preparing download link...", "info");

    try {
        await fetch(primaryUrl, { method: 'HEAD', mode: 'no-cors' });

        safeWindowOpen(primaryUrl);

        setTimeout(() => {
            showToast(`Not working? <a href="${fallbackUrl}" target="_blank" style="color: #ffeb3b; font-weight: bold; text-decoration: underline;">Try Server 2</a>`, 'info');
        }, 1000);

    } catch (error) {
        console.warn("Primary download server is unreachable, switching to fallback.", error);

        showToast("Primary server down. Opening Fallback...", "success");
        safeWindowOpen(fallbackUrl);
    }
}

function restoreLastState() {
    document.getElementById('view-player').classList.remove('active');
    document.body.classList.remove('player-active');
    document.getElementById('iframe-box').innerHTML = '';

    if (navState.query) {

        if (navState.view === 'mobile-search') {
            router('mobile-search');
            performLiveSearch(navState.query);
        } else {

            router('movies');
            navState.query = navState.query;
            performLiveSearch(navState.query);
        }
    } else {

        router(navState.view || 'home');
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const icon = document.getElementById('toggle-icon');

    sidebar.classList.toggle('collapsed');

    if (sidebar.classList.contains('collapsed')) {
        icon.classList.remove('fa-chevron-left');
        icon.classList.add('fa-chevron-right');
    } else {
        icon.classList.remove('fa-chevron-right');
        icon.classList.add('fa-chevron-left');
    }
}

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('ServiceWorker registration successful with scope: ', registration.scope);
            })
            .catch(err => {
                console.log('ServiceWorker registration failed: ', err);
            });
    });
}

const statusToast = document.getElementById('connection-status');

function showConnectionStatus(message, isOnline) {
    if (!statusToast) return;

    statusToast.textContent = message;
    statusToast.className = `connection-toast show ${isOnline ? 'toast-online' : 'toast-offline'}`;

    if (isOnline) {
        setTimeout(() => {
            statusToast.classList.remove('show');
        }, 3000);
    }
}

window.addEventListener('offline', () => {
    showConnectionStatus('You are offline. Showing cached movies.', false);
});

window.addEventListener('online', () => {
    showConnectionStatus('Back online! Ready to stream new movies.', true);
});

function scrollRow(containerId, direction) {
    const el = document.getElementById(containerId);
    if (el) {
        const scrollAmount = el.clientWidth * 0.75 * direction;
        el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
}

window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }
});

window.router = router;
window.openPlayer = openPlayer;
window.shareContent = shareContent;
window.loadSeason = loadSeason;
window.setEpView = setEpView;
window.handleSearch = handleSearch;
window.toggleMobileMenu = toggleMobileMenu;
window.openMobileSearch = openMobileSearch;
window.closePlayer = closePlayer;
window.clearData = clearData;
window.toggleLib = toggleLib;
window.saveSettings = saveSettings;
window.loadVideo = loadVideo;
window.showToast = showToast;
window.handleSmartSearch = handleSmartSearch;
window.downloadContent = downloadContent;
window.toggleSidebar = toggleSidebar;
window.scrollRow = scrollRow;
