import { animate, createTimeline, onScroll, stagger, text, utils } from 'animejs';
import Lenis from 'lenis';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const pageMax = () => document.documentElement.scrollHeight - window.innerHeight;

/**
 * Inertial scrolling. Lenis drives the native scroll position, so every
 * existing consumer (anime.js onScroll, the lattice, the ASCII panel) keeps
 * working unchanged. Anchors stay on in-page links.
 */
function initSmoothScroll() {
  const lenis = new Lenis({
    autoRaf: true,
    anchors: true,
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
  window.addEventListener('pagehide', () => lenis.destroy(), { once: true });
}

/** Hero: word-clip title reveal on load, then the hero fades away on scroll. */
function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;

  const title = hero.querySelector<HTMLElement>('.hero-title');
  const words = hero.querySelectorAll<HTMLElement>('.hero-word-inner');
  const lead = hero.querySelector<HTMLElement>('.hero-lead');
  const actions = hero.querySelector<HTMLElement>('.hero-actions');
  const scrollCue = hero.querySelector<HTMLElement>('.hero-scroll');
  const canvas = hero.querySelector<HTMLElement>('[data-lattice-canvas]');

  if (title) utils.set(title, { opacity: 1 });
  if (lead) utils.set(lead, { opacity: 0, translateY: 16 });
  if (actions) utils.set(actions, { opacity: 0, translateY: 16 });
  if (scrollCue) utils.set(scrollCue, { opacity: 0, translateY: 10 });
  utils.set(words, { translateY: '112%', rotate: 2 });

  const timeline = createTimeline({ defaults: { ease: 'outQuad' } });
  timeline.add(
    words,
    { translateY: ['112%', '0%'], rotate: [2, 0], duration: 900, delay: stagger(120) },
  );
  if (lead) timeline.add(lead, { opacity: [0, 1], translateY: [16, 0], duration: 700 }, '-=620');
  if (actions) timeline.add(actions, { opacity: [0, 1], translateY: [16, 0], duration: 700 }, '-=540');
  if (scrollCue) timeline.add(scrollCue, { opacity: [0, 1], translateY: [10, 0], duration: 700 }, '-=420');

  const copy = hero.querySelector<HTMLElement>('.hero-copy');
  if (copy) {
    animate(copy, {
      translateY: [0, -80],
      opacity: [1, 0],
      ease: 'linear',
      autoplay: onScroll({
        target: hero,
        enter: 'top top',
        leave: 'top bottom',
        sync: true,
        syncEase: 'linear',
      }),
    });
  }

  if (canvas) {
    animate(canvas, {
      translateY: [0, 90],
      opacity: [1, 0.35],
      ease: 'linear',
      autoplay: onScroll({
        target: hero,
        enter: 'top top',
        leave: 'top bottom',
        sync: true,
        syncEase: 'linear',
      }),
    });
  }
}

/**
 * Scrubbed reveals: every `.reveal` below the fold is linked directly to the
 * scrollbar, so it advances and reverses with scrolling instead of playing once.
 * Elements above the fold (or too close to the page end to complete a scrub)
 * fall back to a one-shot entrance.
 */
function initReveals() {
  const vh = window.innerHeight;
  const max = pageMax();
  const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal')).filter(
    (el) => !el.closest('[data-hero]'),
  );

  elements.forEach((el, order) => {
    const rect = el.getBoundingClientRect();
    const absoluteTop = rect.top + window.scrollY;
    const canComplete = absoluteTop <= max + vh * 0.42;
    const aboveFold = rect.top < vh * 0.88;

    const isPerson = Boolean(el.querySelector('.person-card'));
    const isRow = el.matches('.pub-row, .news-row, .fund-row, .tool-row');

    const from: Record<string, number> = { opacity: 0, translateY: 30 };
    const to: Record<string, number> = { opacity: 1, translateY: 0 };
    if (isPerson) {
      from.scale = 0.97;
      to.scale = 1;
    }
    if (isRow) {
      from.translateX = -16;
      to.translateX = 0;
    }

    utils.set(el, from);

    if (aboveFold || !canComplete) {
      animate(el, {
        ...to,
        duration: 780,
        delay: Math.min(order, 6) * 60,
        ease: 'outQuad',
        autoplay: onScroll({
          target: el,
          enter: 'bottom-=6% top',
          repeat: false,
        }),
      });
      return;
    }

    animate(el, {
      ...to,
      ease: 'linear',
      autoplay: onScroll({
        target: el,
        enter: 'bottom-=8% top',
        leave: '42% top',
        sync: true,
        syncEase: 'linear',
      }),
    });
  });
}

/**
 * Masked line reveals: section titles and leads are split into lines, each
 * wrapped in an overflow-hidden mask, then slid up scrubbed to the scrollbar.
 */
function splitIntoLines(el: HTMLElement): HTMLElement[] {
  const source = el.dataset.splitSource ?? el.innerHTML;
  el.dataset.splitSource = source;
  el.innerHTML = source;
  // Authored line breaks are handled by the measured line grouping.
  el.querySelectorAll('br').forEach((br) => br.replaceWith(document.createTextNode(' ')));

  // Wrap words so line breaks can be measured.
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
  for (const node of textNodes) {
    const frag = document.createDocumentFragment();
    for (const part of (node.textContent ?? '').split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
      } else {
        const word = document.createElement('span');
        word.className = 'line-word';
        word.textContent = part;
        frag.appendChild(word);
      }
    }
    node.replaceWith(frag);
  }

  const words = Array.from(el.querySelectorAll<HTMLElement>('.line-word'));
  if (!words.length) return [];

  // Group words into visual lines by their offset.
  const lines: HTMLElement[][] = [];
  let top: number | null = null;
  for (const word of words) {
    const wordTop = word.offsetTop;
    if (top === null || Math.abs(wordTop - top) > 2) {
      lines.push([]);
      top = wordTop;
    }
    lines[lines.length - 1].push(word);
  }

  for (const line of lines) {
    const range = document.createRange();
    range.setStartBefore(line[0]);
    range.setEndAfter(line[line.length - 1]);
    const inner = document.createElement('span');
    inner.className = 'line-inner';
    inner.appendChild(range.extractContents());
    const mask = document.createElement('span');
    mask.className = 'line-mask';
    mask.appendChild(inner);
    el.appendChild(mask);
  }
  // Leftover whitespace would render as phantom lines.
  Array.from(el.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && !(node.textContent ?? '').trim()) node.remove();
  });

  return Array.from(el.querySelectorAll<HTMLElement>('.line-inner'));
}

function initLineReveals() {
  const targets = Array.from(
    document.querySelectorAll<HTMLElement>('.section-title, .section-lead, .page-title'),
  ).filter(
    (el) =>
      Array.from(el.children).every((child) => child.tagName === 'BR') &&
      !el.closest('[data-hero]'),
  );

  const setup = (el: HTMLElement) => {
    const inners = splitIntoLines(el);
    if (!inners.length) return;
    utils.set(inners, { translateY: '112%' });
    animate(inners, {
      translateY: ['112%', '0%'],
      ease: 'linear',
      delay: stagger(70),
      autoplay: onScroll({
        target: el,
        enter: 'bottom-=10% top',
        leave: '46% top',
        sync: true,
        syncEase: 'linear',
      }),
    });
  };

  targets.forEach(setup);

  let resizeTimer = 0;
  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        targets.forEach((el) => {
          if (document.contains(el)) setup(el);
        });
      }, 250);
    },
    { passive: true },
  );
}

/**
 * Odometer indices: each digit gets a glyph column that flips through random
 * digits on hover (research rows) or once on entrance (section indices).
 */
function initOdometer() {
  const digits = '0123456789';
  const targets = Array.from(
    document.querySelectorAll<HTMLElement>('.section-index .mono, .research-index'),
  );

  targets.forEach((el) => {
    const text = el.textContent ?? '';
    el.textContent = '';
    let digitIndex = 0;
    for (const ch of text) {
      if (!/\d/.test(ch)) {
        el.appendChild(document.createTextNode(ch));
        continue;
      }
      const odo = document.createElement('span');
      odo.className = 'odo';
      const track = document.createElement('span');
      track.className = 'odo-track';
      track.style.setProperty('--odo-delay', `${digitIndex * 28}ms`);
      // Rest and end glyphs are the real digit, so the track can reset unseen.
      const glyphs = [ch];
      for (let i = 0; i < 4; i++) glyphs.push(digits[Math.floor(Math.random() * 10)]);
      glyphs.push(ch);
      for (const g of glyphs) {
        const glyph = document.createElement('span');
        glyph.className = 'odo-glyph';
        glyph.textContent = g;
        track.appendChild(glyph);
      }
      track.style.setProperty('--odo-count', String(glyphs.length - 1));
      odo.appendChild(track);
      el.appendChild(odo);
      digitIndex++;
    }
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).style.setProperty('--odo-progress', '1');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll<HTMLElement>('.section-index .odo').forEach((odo) => io.observe(odo));
}

/** Mono labels decode from noise once when they scroll into view. */
function initScramble() {
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => {
    animate(el, {
      text: text.scrambleText({ chars: 'symbols', duration: 850, from: 'left' }),
      autoplay: onScroll({
        target: el,
        enter: 'bottom-=8% top',
        repeat: false,
      }),
    });
  });
}

if (!reduced) {
  try {
    initSmoothScroll();
    initHero();
    initReveals();
    initLineReveals();
    initOdometer();
    initScramble();
  } catch {
    // Never leave content hidden if an animation fails.
    document.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }
}
