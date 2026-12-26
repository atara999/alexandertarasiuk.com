(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Scroll progress bar */
  var bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
  function onScroll(){
    var h = document.documentElement;
    var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = 'scaleX(' + p + ')';
    top.classList.toggle('show', h.scrollTop > 600);
    highlight();
  }

  /* 2. Back-to-top button */
  var top = document.createElement('button');
  top.className = 'totop'; top.setAttribute('aria-label','Back to top'); top.innerHTML = '↑';
  top.onclick = function(){ window.scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); };
  document.body.appendChild(top);

  /* 3. Active nav link while scrolling */
  var links = [].slice.call(document.querySelectorAll('.links a[href^="#"]'));
  function highlight(){
    var y = window.scrollY + 140, cur = null;
    links.forEach(function(a){
      var s = document.querySelector(a.getAttribute('href'));
      if (s && s.offsetTop <= y) cur = a;
    });
    links.forEach(function(a){ a.classList.toggle('active', a === cur); });
  }

  /* 4. Mobile menu */
  var nav = document.querySelector('.nav-inner'), menu = document.querySelector('.links');
  if (nav && menu){
    var btn = document.createElement('button');
    btn.className = 'burger'; btn.setAttribute('aria-label','Menu'); btn.innerHTML = '<span></span><span></span>';
    btn.onclick = function(){ document.body.classList.toggle('menu-open'); };
    nav.appendChild(btn);
    menu.addEventListener('click', function(){ document.body.classList.remove('menu-open'); });
  }

  /* 5. Reveal on scroll */
  var items = document.querySelectorAll('.item, .card, .pub, .skills > div, .stats > div, .prose > *, .facts > div, .side');
  if ('IntersectionObserver' in window && !reduce){
    items.forEach(function(el){ el.classList.add('reveal'); });
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold: .12});
    items.forEach(function(el){ io.observe(el); });
  }

  /* 6. Count-up stats */
  var nums = document.querySelectorAll('.num');
  function countUp(el){
    var txt = el.textContent, m = txt.match(/^()(\d+)(.*)$/);
    if (!m || reduce) return;
    var end = +m[2], start = end > 1000 ? end - 30 : 0, t0 = null;
    function step(t){
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
      el.textContent = m[1] + Math.round(start + (end - start) * e) + m[3];
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window){
    var io2 = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ countUp(e.target); io2.unobserve(e.target); } });
    }, {threshold: .6});
    nums.forEach(function(n){ if (!n.hasAttribute('data-nocount')) io2.observe(n); });
  }

  /* 7. Rotating word in the hero headline */
  var rot = document.querySelector('.rotate');
  if (rot && !reduce){
    var words = rot.getAttribute('data-words').split('|'), i = 0;
    setInterval(function(){
      rot.classList.add('out');
      setTimeout(function(){ i = (i + 1) % words.length; rot.textContent = words[i]; rot.classList.remove('out'); }, 350);
    }, 2600);
  }

  /* 8. Animated power-grid background in the hero */
  var cv = document.querySelector('.grid-bg');
  if (cv && cv.getContext){
    var ctx = cv.getContext('2d'), W, H, dpr, nodes = [], edges = [], pulses = [];
    function build(){
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.offsetWidth; H = cv.offsetHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
      nodes = []; edges = []; pulses = [];
      var g = 90, cols = Math.ceil(W / g) + 1, rows = Math.ceil(H / g) + 1;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++){
        nodes.push({x: c * g + (r % 2) * 20, y: r * g + 10, on: Math.random() < .55});
      }
      for (var n = 0; n < nodes.length; n++){
        if (!nodes[n].on) continue;
        var right = nodes[n + 1], down = nodes[n + cols];
        if (right && right.on && (n % cols) < cols - 1 && Math.random() < .7) edges.push([nodes[n], right]);
        if (down && down.on && Math.random() < .6) edges.push([nodes[n], down]);
      }
    }
    function draw(){
      ctx.clearRect(0,0,W,H);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath();
      edges.forEach(function(e){ ctx.moveTo(e[0].x, e[0].y); ctx.lineTo(e[1].x, e[1].y); });
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      nodes.forEach(function(n){ if (n.on){ ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3); } });
      if (!reduce && edges.length && pulses.length < 14 && Math.random() < .12){
        pulses.push({e: edges[(Math.random() * edges.length) | 0], t: 0, v: .006 + Math.random() * .01});
      }
      pulses = pulses.filter(function(p){
        p.t += p.v; if (p.t > 1) return false;
        var a = p.e[0], b = p.e[1], x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
        var grd = ctx.createRadialGradient(x, y, 0, x, y, 14);
        grd.addColorStop(0, 'rgba(245,179,1,0.9)'); grd.addColorStop(1, 'rgba(245,179,1,0)');
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, 14, 0, 6.283); ctx.fill();
        return true;
      });
      if (!reduce) requestAnimationFrame(draw);
    }
    build(); draw();
    var to; window.addEventListener('resize', function(){ clearTimeout(to); to = setTimeout(function(){ build(); if (reduce) draw(); }, 200); });
  }

  /* 9. Photo tilt on hover */
  var photo = document.querySelector('.arch');
  if (photo && !reduce && window.matchMedia('(hover: hover)').matches){
    photo.addEventListener('mousemove', function(e){
      var r = photo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      photo.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg)';
    });
    photo.addEventListener('mouseleave', function(){ photo.style.transform = ''; });
  }

  /* 10. Copy email button */
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var v = b.getAttribute('data-copy'), old = b.textContent;
      function done(){ b.textContent = 'Copied ✓'; setTimeout(function(){ b.textContent = old; }, 1600); }
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function(){});
    });
  });

  /* 11. Project filters */
  var fbtns = document.querySelectorAll('.filter'), cards = document.querySelectorAll('.cards .card');
  fbtns.forEach(function(b){
    b.addEventListener('click', function(){
      var f = b.getAttribute('data-filter');
      fbtns.forEach(function(x){ x.classList.toggle('on', x === b); });
      cards.forEach(function(c){
        var show = f === 'all' || c.getAttribute('data-cat') === f;
        c.classList.toggle('hide', !show);
        c.classList.remove('pop');
        if (show){ c.classList.add('in'); void c.offsetWidth; c.classList.add('pop'); }
      });
    });
  });

  /* 12. Apple-style: nav tightens on scroll */
  function navState(){ document.body.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', navState, {passive:true}); navState();

  /* 13. Scroll-scrubbed statement: words light up as you scroll */
  var st = document.querySelector('.statement'), stx = document.querySelector('.statement-text');
  if (st && stx){
    var gold = ['invisible.','works,','engineer'];
    stx.innerHTML = stx.textContent.trim().split(/\s+/).map(function(w){
      return '<span class="w' + (gold.indexOf(w) > -1 ? ' gold' : '') + '">' + w + '</span>';
    }).join(' ');
    var ws = stx.querySelectorAll('.w');
    function scrub(){
      var r = st.getBoundingClientRect(), total = st.offsetHeight - window.innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1,total) * 1.15));
      var n = Math.round(p * ws.length);
      ws.forEach(function(w,i){ w.classList.toggle('lit', i < n); });
    }
    if (reduce){ ws.forEach(function(w){ w.classList.add('lit'); }); }
    else { window.addEventListener('scroll', scrub, {passive:true}); scrub(); }
  }

  /* 14. Highlights carousel arrows */
  var track = document.querySelector('.hl-track');
  document.querySelectorAll('.hl-btn').forEach(function(b){
    b.addEventListener('click', function(){
      track.scrollBy({left: (+b.getAttribute('data-dir')) * 362, behavior: reduce ? 'auto' : 'smooth'});
    });
  });

  /* 15. Cursor spotlight on cards */
  document.querySelectorAll('.card, .hl-card').forEach(function(c){
    c.addEventListener('mousemove', function(e){
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* 16. Headings wipe in */
  if ('IntersectionObserver' in window && !reduce){
    var hs = document.querySelectorAll('section h2');
    var io3 = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target._h.classList.add('in'); io3.unobserve(e.target); } });
    }, {threshold:.1});
    hs.forEach(function(h){ h.classList.add('wipe'); h.parentNode._h = h; io3.observe(h.parentNode); });
  }

  window.addEventListener('scroll', onScroll, {passive: true});
  onScroll();
})();
