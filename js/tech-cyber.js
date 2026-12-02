(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var themeMedia = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function injectHeroDetails() {
    var header = document.getElementById('page-header');
    var siteInfo = header && header.querySelector('#site-info');
    if (!siteInfo) return;

    if (!siteInfo.querySelector('.tech-hero-kicker')) {
      var kicker = make('div', 'tech-hero-kicker', 'SYSTEM ONLINE  //  HELLO, WORLD');
      siteInfo.insertBefore(kicker, siteInfo.firstChild);
    }

    if (!siteInfo.querySelector('.tech-hero-meta')) {
      var meta = make('div', 'tech-hero-meta');
      ['THINK', 'BUILD', 'SHARE'].forEach(function (label) {
        meta.appendChild(make('span', '', '// ' + label));
      });
      var subtitle = siteInfo.querySelector('#site-subtitle');
      if (subtitle && subtitle.nextSibling) {
        siteInfo.insertBefore(meta, subtitle.nextSibling);
      } else {
        siteInfo.appendChild(meta);
      }
    }

    if (header.classList.contains('full_page') && !header.querySelector('.tech-side-mark')) {
      var mark = make('div', 'tech-side-mark', 'SCROLL TO EXPLORE  ·  01 / CODE');
      header.appendChild(mark);
    }
  }

  function ensureSubtitle() {
    var siteInfo = document.querySelector('#page-header #site-info');
    if (!siteInfo) return null;
    var wrapper = siteInfo.querySelector('#site-subtitle');
    if (!wrapper) {
      wrapper = make('div');
      wrapper.id = 'site-subtitle';
      var title = siteInfo.querySelector('#site-title');
      if (title && title.nextSibling) {
        siteInfo.insertBefore(wrapper, title.nextSibling);
      } else {
        siteInfo.appendChild(wrapper);
      }
    }
    var target = wrapper.querySelector('#subtitle');
    if (!target) {
      target = make('span');
      target.id = 'subtitle';
      wrapper.appendChild(target);
    }
    return target;
  }

  function initTypewriter() {
    var target = ensureSubtitle();
    if (!target) return;

    var phrases = [
      '用代码记录世界，用思考连接未来',
      '保持好奇 · 持续构建',
      '把复杂留给系统，把简单留给用户',
      'Stay curious. Keep shipping.'
    ];

    if (reduceMotion) {
      target.textContent = phrases[0];
      return;
    }

    var phraseIndex = 0;
    var charIndex = 0;
    var deleting = false;
    var timer = null;

    function tick() {
      var phrase = phrases[phraseIndex];
      if (!deleting) {
        charIndex += 1;
        target.textContent = phrase.slice(0, charIndex);
        if (charIndex >= phrase.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1900);
          return;
        }
        timer = window.setTimeout(tick, 72);
      } else {
        charIndex -= 1;
        target.textContent = phrase.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          timer = window.setTimeout(tick, 420);
          return;
        }
        timer = window.setTimeout(tick, 35);
      }
    }

    window.setTimeout(function () {
      target.textContent = '';
      charIndex = 0;
      deleting = false;
      tick();
    }, 650);
  }

  function injectProgressBar() {
    if (document.getElementById('tech-scroll-progress')) return;
    var bar = make('div');
    bar.id = 'tech-scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var ticking = false;
    function update() {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      var height = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      var percent = Math.min(Math.max(scrollTop / height, 0), 1);
      bar.style.width = (percent * 100).toFixed(2) + '%';
      ticking = false;
    }
    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  function injectFooterStatus() {
    var footerWrap = document.querySelector('#footer .footer-other') || document.querySelector('#footer-wrap');
    if (!footerWrap || footerWrap.querySelector('.tech-footer-status')) return;
    var status = make('div', 'tech-footer-status', 'SYSTEM ONLINE  //  POWERED BY CURIOSITY');
    footerWrap.appendChild(status);
  }

  function initHeroSpotlight() {
    var header = document.getElementById('page-header');
    if (!header || reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;

    header.addEventListener('pointermove', function (event) {
      var rect = header.getBoundingClientRect();
      var x = ((event.clientX - rect.left) / rect.width) * 100;
      var y = ((event.clientY - rect.top) / rect.height) * 100;
      header.style.setProperty('--tech-mx', x.toFixed(2) + '%');
      header.style.setProperty('--tech-my', y.toFixed(2) + '%');
    }, { passive: true });
  }

  function initNetworkCanvas() {
    var host = document.getElementById('web_bg');
    if (!host) return;
    if (document.getElementById('tech-network-canvas')) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'tech-network-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var points = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var animationFrame = null;
    var lastFrame = 0;
    var isVisible = !document.hidden;

    function themeName() {
      return document.documentElement.getAttribute('data-theme') || 'dark';
    }

    function resize() {
      width = host.clientWidth || window.innerWidth;
      height = host.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var density = width < 768 ? 26000 : 19000;
      var count = Math.max(18, Math.min(width < 768 ? 34 : 82, Math.floor((width * height) / density)));
      points = [];
      for (var i = 0; i < count; i += 1) {
        points.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          r: Math.random() * 1.5 + 0.7
        });
      }
    }

    function draw(timestamp) {
      if (!isVisible) {
        animationFrame = window.requestAnimationFrame(draw);
        return;
      }

      if (!reduceMotion && timestamp - lastFrame < 32) {
        animationFrame = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = timestamp;

      ctx.clearRect(0, 0, width, height);
      var light = themeName() === 'light';
      var lineColor = light ? '0,126,154' : '0,229,255';
      var secondColor = light ? '93,71,190' : '139,92,246';
      var nodeAlpha = light ? 0.28 : 0.58;
      var lineAlpha = light ? 0.1 : 0.18;
      var connectionDistance = width < 768 ? 105 : 145;

      for (var i = 0; i < points.length; i += 1) {
        var p = points[i];
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        for (var j = i + 1; j < points.length; j += 1) {
          var q = points[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < connectionDistance) {
            var alpha = (1 - distance / connectionDistance) * lineAlpha;
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(' + (j % 5 === 0 ? secondColor : lineColor) + ',' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + (i % 7 === 0 ? secondColor : lineColor) + ',' + nodeAlpha + ')';
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener('resize', function () {
      window.clearTimeout(window.__techCanvasResizeTimer);
      window.__techCanvasResizeTimer = window.setTimeout(resize, 160);
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      isVisible = !document.hidden;
      if (isVisible && !reduceMotion && !animationFrame) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    });

    animationFrame = window.requestAnimationFrame(draw);
  }

  onReady(function () {
    injectHeroDetails();
    initTypewriter();
    injectProgressBar();
    injectFooterStatus();
    initHeroSpotlight();
    initNetworkCanvas();
    document.documentElement.classList.add('tech-ready');
  });
})();
