// ===== GLOBALS =====
let currentFilter = 'all';
let currentVideoFilter = 'all';
let likedArticles = JSON.parse(localStorage.getItem('likedArticles')||'{}');
let quoteIndex = 0;
let pollVoted = localStorage.getItem('pollVoted') === 'true';

// ===== ARTICLES =====
function renderArticles() {
  const q = (document.getElementById('articleSearch')?.value||'').toLowerCase();
  const grid = document.getElementById('articlesGrid');
  const filtered = articles.filter(a => {
    const matchCat = currentFilter === 'all' || a.cat === currentFilter;
    const matchQ = !q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  if (!filtered.length) {
    grid.innerHTML = '<p style="color:var(--muted);text-align:center;grid-column:1/-1;padding:3rem 0">No articles match your search. Try a different term or filter.</p>';
    return;
  }
  grid.innerHTML = filtered.map(a => {
    const liked = likedArticles[a.id];
    return `<a class="article-card reveal visible" href="${a.url}" target="_blank" rel="noopener" id="article-${a.id}">
      <div class="article-actions">
        <button class="like-btn ${liked?'liked':''}" onclick="toggleLike(event,${a.id})" aria-label="Like">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="${liked?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          ${a.likes + (liked?1:0)}
        </button>
      </div>
      <div class="article-img-wrap"><img class="article-img" src="${a.img}" alt="${a.title}" loading="lazy"/></div>
      <div class="article-body">
        <span class="article-tag ${a.tagClass}">${a.tag}</span>
        <h3 class="article-title">${a.title}</h3>
        <p class="article-excerpt">${a.excerpt}</p>
        <div class="article-meta">
          <img class="author-img" src="${a.authorImg}" alt="${a.author}"/>
          <span>${a.author}</span><span style="opacity:.4">·</span><span>${a.readTime}</span><span style="opacity:.4">·</span><span>${a.date}</span>
        </div>
      </div>
    </a>`;
  }).join('');
}

function setFilter(btn, cat) {
  currentFilter = cat;
  document.querySelectorAll('.filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderArticles();
}

function filterArticles() { renderArticles(); }

function toggleLike(e, id) {
  e.preventDefault(); e.stopPropagation();
  likedArticles[id] = !likedArticles[id];
  localStorage.setItem('likedArticles', JSON.stringify(likedArticles));
  renderArticles();
}

// ===== VIDEOS =====
function renderPlaylist() {
  const list = document.getElementById('videoPlaylist');
  const filtered = currentVideoFilter === 'all' ? videos : videos.filter(v => v.cat === currentVideoFilter);
  list.innerHTML = filtered.map((v, i) => `
    <div class="video-item ${i===0?'active':''}" onclick="playVideo('${v.id}',this)" data-vid="${v.id}">
      <div class="video-thumb-sm">
        <img src="https://img.youtube.com/vi/${v.id}/mqdefault.jpg" alt="${v.title}" loading="lazy"/>
        <div class="play-badge"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div>
      </div>
      <div class="video-item-info">
        <div class="video-item-channel">${v.channel} · ${v.speaker}</div>
        <div class="video-item-title">${v.title}</div>
        <div class="video-item-dur">${v.duration} · ${v.views} views</div>
      </div>
    </div>
  `).join('');
  // Auto-play first video
  if (filtered.length) playVideo(filtered[0].id, list.querySelector('.video-item'));
}

function playVideo(id, el) {
  const iframe = document.getElementById('mainIframe');
  const ph = document.getElementById('playerPlaceholder');
  iframe.src = `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;
  iframe.style.display = 'block';
  if (ph) ph.style.display = 'none';
  const v = videos.find(x => x.id === id);
  if (v) {
    document.getElementById('playerTitle').textContent = v.title;
    document.getElementById('playerMeta').textContent = `${v.channel} · ${v.speaker} · ${v.duration} · ${v.views} views`;
    document.getElementById('playerDesc').textContent = v.desc;
    document.getElementById('playerInfo').style.display = 'block';
  }
  document.querySelectorAll('.video-item').forEach(item => item.classList.remove('active'));
  if (el) el.classList.add('active');
}

function setVideoFilter(btn, cat) {
  currentVideoFilter = cat;
  document.querySelectorAll('.video-cat-tabs .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderPlaylist();
}

// ===== SOCIAL =====
function renderSocial(filter) {
  filter = filter || 'all';
  const grid = document.getElementById('socialGrid');
  const filtered = filter === 'all' ? socialPosts : socialPosts.filter(p => p.platform === filter);
  grid.innerHTML = filtered.map(p => `
    <div class="social-card reveal visible">
      <div class="social-card-header">
        <img class="social-avatar" src="${p.avatar}" alt="${p.handle}" loading="lazy"/>
        <div><span class="social-handle">${p.handle}</span><span class="social-username">${p.username}</span></div>
        <span class="social-platform-badge" title="${p.platform}">${p.icon}</span>
      </div>
      <p class="social-text">${p.text}</p>
      <div class="social-footer">
        <span class="social-stat"><svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>${p.likes}</span>
        <span class="social-stat"><svg fill="currentColor" viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>${p.shares}</span>
        <span class="social-time">${p.time}</span>
      </div>
    </div>
  `).join('');
}

document.getElementById('socialTabs').addEventListener('click', e => {
  if (!e.target.classList.contains('social-tab')) return;
  document.querySelectorAll('.social-tab').forEach(t => t.classList.remove('active'));
  e.target.classList.add('active');
  renderSocial(e.target.dataset.filter);
});

// ===== QUOTES CAROUSEL =====
function renderQuotes() {
  document.getElementById('quoteTrack').innerHTML = quotes.map(q => `
    <div class="quote-slide"><div class="quote-card">
      <div class="quote-icon">❝</div>
      <p class="quote-text">${q.text}</p>
      <div class="quote-author">
        <img src="${q.img}" alt="${q.author}"/>
        <div class="quote-author-info"><strong>${q.author}</strong><span>${q.role}</span></div>
      </div>
    </div></div>
  `).join('');
  document.getElementById('carouselDots').innerHTML = quotes.map((_, i) =>
    `<button class="carousel-dot ${i===0?'active':''}" onclick="goToQuote(${i})" aria-label="Quote ${i+1}"></button>`
  ).join('');
}

function goToQuote(i) {
  quoteIndex = i;
  document.getElementById('quoteTrack').style.transform = `translateX(-${i*100}%)`;
  document.querySelectorAll('.carousel-dot').forEach((d, idx) => d.classList.toggle('active', idx===i));
}

setInterval(() => { goToQuote((quoteIndex + 1) % quotes.length); }, 6000);

// ===== POLL =====
function renderPoll() {
  const total = pollData.reduce((s, o) => s + o.votes, 0);
  document.getElementById('pollOptions').innerHTML = pollData.map((o, i) => {
    const pct = Math.round(o.votes / total * 100);
    if (pollVoted) {
      return `<div class="poll-option voted"><div class="poll-option-bar" style="width:${pct}%"></div><span class="poll-option-text">${o.text}</span><span class="poll-option-pct">${pct}%</span></div>`;
    }
    return `<button class="poll-option" onclick="castVote(${i})"><span class="poll-option-text">${o.text}</span></button>`;
  }).join('');
  document.getElementById('pollTotal').textContent = pollVoted ? `${total.toLocaleString()} total votes` : '';
}

function castVote(i) {
  pollData[i].votes += 1;
  pollVoted = true;
  localStorage.setItem('pollVoted', 'true');
  renderPoll();
}

// ===== ACTIONS =====
function renderActions() {
  document.getElementById('actionGrid').innerHTML = actions.map((a, i) => `
    <a class="action-card reveal visible" href="${a.url}" ${a.url==='#share'?'onclick="handleShare(event)"':'target="_blank" rel="noopener"'} id="action-${i}">
      <div class="action-icon ${a.iconCls}">${a.icon}</div>
      <h3>${a.title}</h3><p>${a.desc}</p>
      <span class="action-link">${a.link}<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg></span>
    </a>
  `).join('');
}

// ===== COUNTERS =====
function animateCounters() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / 1800, 1);
        const e = 1 - Math.pow(1 - p, 3);
        const v = Math.floor(e * target);
        el.textContent = target >= 1e6 ? (v/1e6).toFixed(1)+'M+' : target >= 1000 ? v.toLocaleString()+'+' : v+'+';
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      // Animate stat bar
      const bar = el.closest('.stat-card')?.querySelector('.stat-bar-fill');
      if (bar) bar.style.width = bar.dataset.width + '%';
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-number[data-target]').forEach(c => obs.observe(c));
}

// ===== REVEAL =====
function observeReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ===== NAV =====
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
  document.getElementById('backTop').classList.toggle('show', window.scrollY > 600);
  // Reading progress
  const h = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById('readingProgress').style.width = h > 0 ? (window.scrollY / h * 100) + '%' : '0%';
});

document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('mobileMenu').classList.toggle('open');
});
function closeMobileMenu() { document.getElementById('mobileMenu').classList.remove('open'); }

// ===== NEWSLETTER =====
function handleSubscribe(e) {
  e.preventDefault();
  const btn = document.getElementById('subBtn');
  btn.textContent = '✓ Subscribed!';
  btn.style.background = '#0d9488';
  btn.disabled = true;
  setTimeout(() => { btn.textContent = 'Subscribe Free'; btn.style.background = ''; btn.disabled = false; document.getElementById('emailInput').value = ''; }, 3000);
}

// ===== SHARE =====
function handleShare(e) {
  e.preventDefault();
  if (navigator.share) {
    navigator.share({ title:'Equal Ground', text:'Advocacy for racial & gender equality', url:location.href });
  } else {
    navigator.clipboard.writeText(location.href).then(() => alert('Link copied!'));
  }
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  renderArticles();
  renderPlaylist();
  renderSocial();
  renderQuotes();
  renderPoll();
  renderActions();
  observeReveal();
  animateCounters();
});
