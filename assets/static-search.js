/* Static replacement for the WordPress search: live suggestions + /search/?q= results page. */
(function () {
  var cache = null;
  function load() {
    if (!cache) cache = fetch('/assets/search-index.json').then(function (r) { return r.json(); });
    return cache;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function find(items, q) {
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var rank = { course: 0, page: 1, tag: 2 };
    return items.filter(function (it) {
      var hay = (it.t + ' ' + it.d + ' ' + it.u.replace(/[-\/]/g, ' ')).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    }).sort(function (a, b) { return rank[a.k] - rank[b.k]; });
  }

  var css = document.createElement('style');
  css.textContent =
    '.ss-drop{position:absolute;left:0;right:0;top:100%;z-index:9999;background:#fff;border:1px solid #e3e4e6;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.12);margin-top:4px;max-height:360px;overflow:auto;text-align:left}' +
    '.ss-drop a{display:flex;align-items:center;gap:10px;padding:8px 12px;color:#202435;font-size:14px;text-decoration:none;border-bottom:1px solid #f1f1f1}' +
    '.ss-drop a:hover{background:#f7f8fd}.ss-drop img{width:40px;height:40px;object-fit:cover;border-radius:4px;flex:none}' +
    '.ss-drop small{display:block;color:#9b9bb4;font-size:11px;text-transform:uppercase}' +
    '.ss-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;margin-top:20px}' +
    '.ss-card{display:block;border:1px solid #e3e4e6;border-radius:8px;overflow:hidden;color:#202435;text-decoration:none;background:#fff}' +
    '.ss-card:hover{box-shadow:0 6px 18px rgba(0,0,0,.08)}.ss-card img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}' +
    '.ss-card div{padding:12px}.ss-card h3{font-size:15px;margin:0 0 4px}.ss-card p{font-size:13px;color:#71778e;margin:0}';
  document.head.appendChild(css);

  document.querySelectorAll('form.search-form, form.wp-block-search').forEach(function (form) {
    var input = form.querySelector('input[name="q"]');
    if (!input) return;
    if (getComputedStyle(form).position === 'static') form.style.position = 'relative';
    var drop = document.createElement('div');
    drop.className = 'ss-drop'; drop.hidden = true;
    form.appendChild(drop);
    input.addEventListener('input', function () {
      var q = input.value.trim();
      if (q.length < 2) { drop.hidden = true; return; }
      load().then(function (items) {
        var res = find(items, q).slice(0, 8);
        drop.innerHTML = res.length ? res.map(function (it) {
          return '<a href="' + esc(it.u) + '">' + (it.i ? '<img src="' + esc(it.i) + '" alt="" loading="lazy">' : '') +
            '<span><small>' + esc(it.k) + '</small>' + esc(it.t) + '</span></a>';
        }).join('') : '<a href="#" onclick="return false">No results</a>';
        drop.hidden = false;
      });
    });
    document.addEventListener('click', function (e) { if (!form.contains(e.target)) drop.hidden = true; });
    form.addEventListener('submit', function (e) {
      if (!input.value.trim()) e.preventDefault();
    });
  });

  var out = document.getElementById('static-search-results');
  if (out) {
    var q = new URLSearchParams(location.search).get('q') || '';
    document.querySelectorAll('input[name="q"]').forEach(function (i) { i.value = q; });
    var head = document.getElementById('static-search-title');
    if (head) head.textContent = q ? 'Search results for “' + q + '”' : 'Search';
    load().then(function (items) {
      var res = find(items, q);
      out.innerHTML = !q ? '<p>Type a course or page name in the search box above.</p>' :
        !res.length ? '<p>No results found. Try another word, or browse <a href="/shop/">all courses</a>.</p>' :
        '<div class="ss-grid">' + res.map(function (it) {
          return '<a class="ss-card" href="' + esc(it.u) + '">' + (it.i ? '<img src="' + esc(it.i) + '" alt="" loading="lazy">' : '') +
            '<div><h3>' + esc(it.t) + '</h3><p>' + esc(it.d || it.k) + '</p></div></a>';
        }).join('') + '</div>';
    });
  }
})();
