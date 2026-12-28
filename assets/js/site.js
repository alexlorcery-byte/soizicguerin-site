/* Soizic Guérin – interactions du site
   ---------------------------------------------------------------
   LIEN DE RÉSERVATION EN LIGNE : collez le lien Calendly entre les
   guillemets ci-dessous. Tous les boutons « Réserver » du site
   l'utiliseront automatiquement, et la carte « En ligne » apparaîtra
   sur la page Rendez-vous. Laissé vide, les boutons mènent à la page
   Rendez-vous (téléphone et e-mail).
   --------------------------------------------------------------- */
const BOOKING_URL = 'https://calendly.com/soizicguerin/developpement-personnel-1h30';

(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const easeOutCubic = (t) => 1 - (1 - t) ** 3;
  const easeOutBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Réservation */
  if (BOOKING_URL) {
    document.querySelectorAll('[data-booking]').forEach((a) => {
      a.href = BOOKING_URL;
      a.target = '_blank';
      a.rel = 'noopener';
    });
    document.querySelectorAll('[data-booking-online]').forEach((el) => { el.hidden = false; });
  }

  /* En-tête */
  const header = document.querySelector('.site-header');
  const ctaBar = document.querySelector('.cta-bar');
  const growEl = document.querySelector('[data-grow]');
  const onScroll = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    header?.classList.toggle('is-scrolled', y > 8);
    if (ctaBar) {
      const nearEnd = vh + y > document.body.scrollHeight - 420;
      // la barre s'efface pendant la pousse, qui a ses propres boutons en bas d'écran
      const g = growEl?.getBoundingClientRect();
      const inGrow = g ? g.top < vh * 0.6 && g.bottom > vh * 0.4 : false;
      ctaBar.classList.toggle('is-visible', y > 520 && !nearEnd && !inGrow);
    }
  };

  /* Menu mobile */
  const toggle = document.querySelector('.menu-toggle');
  const sheet = document.getElementById('menu');
  const setMenu = (open) => {
    if (!toggle || !sheet) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-toggle__label').textContent = open ? 'Fermer' : 'Menu';
    sheet.hidden = !open;
    root.style.overflow = open ? 'hidden' : '';
    if (open) sheet.querySelector('a')?.focus();
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  sheet?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Apparitions au défilement */
  const targets = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }
  setTimeout(() => {
    targets.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); });
  }, 2500);

  /* « Vous vous reconnaissez ? » : une réponse par situation, et deux combinaisons fréquentes */
  const quiz = document.querySelector('[data-quiz]');
  const answer = document.querySelector('[data-answer]');
  if (quiz && answer) {
    const tiles = [...quiz.querySelectorAll('[data-tile]')];
    const ANSWERS = {
      fatigue: ['Votre fatigue mérite d\u2019être entendue.', 'Ensemble, nous regardons ce qui vous épuise et ce dont vous avez besoin pour vous ressourcer. Si elle dure, parlez-en aussi à votre médecin.'],
      oubli: ['Il est temps de vous remettre au centre.', 'Nous travaillons sur votre valeur et sur vos limites, pour donner sans vous perdre.'],
      perdu: ['On commence par faire le point.', 'La première séance sert justement à poser vos objectifs. Ensuite, on avance pas à pas.'],
      relations: ['Vous pouvez dire ce que vous ressentez.', 'Avec la communication non violente, vous apprenez à exprimer vos émotions et vos besoins sans retenue et avec assurance.'],
    };
    const COMBOS = [
      [['fatigue', 'oubli'], 'Souvent, l\u2019épuisement vient de là : à force de tout donner, il ne reste plus rien pour soi.'],
      [['perdu', 'relations'], 'Se sentir perdu(e) et déçu(e) dans ses relations va souvent de pair : mieux se connaître aide à mieux dire ce dont on a besoin.'],
    ];
    const count = answer.querySelector('.answer__count');
    const intro = answer.querySelector('.answer__text');
    const list = answer.querySelector('.answer__list');
    const combo = answer.querySelector('.answer__combo');
    const cta = answer.querySelector('.answer__cta');
    const update = () => {
      const picked = tiles.filter((t) => t.getAttribute('aria-pressed') === 'true');
      const ids = picked.map((t) => t.dataset.tile);
      quiz.classList.toggle('has-pick', picked.length > 0);
      list.replaceChildren();
      picked.forEach((t) => {
        const [title, body] = ANSWERS[t.dataset.tile];
        const li = document.createElement('li');
        const b = document.createElement('strong');
        b.textContent = title + ' ';
        b.style.color = getComputedStyle(t).backgroundColor;
        li.append(b, body);
        list.append(li);
      });
      const hit = COMBOS.find(([need]) => need.every((n) => ids.includes(n)));
      combo.hidden = !hit;
      if (hit) combo.textContent = hit[1];
      const n = picked.length;
      if (n === 0) {
        count.textContent = 'Choisissez une ou plusieurs situations';
        intro.textContent = 'Rien n\u2019est enregistré : c\u2019est seulement pour vous.';
      } else if (n === 1) {
        count.textContent = '1 situation';
        intro.textContent = 'Voici ce que nous pourrions travailler ensemble :';
      } else if (n < 4) {
        count.textContent = n + ' situations';
        intro.textContent = 'Plusieurs situations à la fois, c\u2019est fréquent et cela se travaille :';
      } else {
        count.textContent = '4 situations';
        intro.textContent = 'Tout cela à la fois ? Il est vraiment temps de penser à vous :';
      }
      cta.hidden = n === 0;
    };
    tiles.forEach((t) => t.addEventListener('click', () => {
      t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
      update();
    }));
    update();
  }

  /* Moment de défilement : la pousse grandit, une feuille par étape */
  const grow = document.querySelector('[data-grow]');
  let renderGrow = null;
  if (grow) {
    const stem = grow.querySelector('.stem');
    const leaves = [...grow.querySelectorAll('.leaf-inner')];
    const labels = [...grow.querySelectorAll('.leaf-label')];
    const tip = grow.querySelector('.tip-group');
    const bloom = grow.querySelector('.bloom-inner');
    const steps = [...grow.querySelectorAll('.grow__step')];
    const bars = [...grow.querySelectorAll('.grow__bars i')];
    const counter = grow.querySelector('[data-step-count]');
    const end = grow.querySelector('.grow__end');
    const total = stem.getTotalLength();
    // Les feuilles sont placées sur la tige : on retrouve la longueur où la tige passe à leur hauteur.
    const nodeY = leaves.map((l) => Number(l.closest('[data-y]').dataset.y));
    const samples = [];
    for (let i = 0; i <= 400; i++) samples.push(stem.getPointAtLength((total * i) / 400).y);
    const nodes = [0, ...nodeY.map((y) => {
      const i = samples.findIndex((sy) => sy <= y);
      return i < 0 ? 1 : i / 400;
    }), 1];
    stem.style.strokeDasharray = `${total} ${total}`;
    let current = -1;
    // 0.03–0.80  quatre étapes : la tige monte vite jusqu'au nœud suivant, puis la feuille s'ouvre et reste
    // 0.80–0.90  la tige finit sa course et le cœur du logo éclot au sommet
    // 0.88–1.00  l'invitation à réserver apparaît
    renderGrow = () => {
      const rect = grow.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const p = clamp(-rect.top / Math.max(1, rect.height - vh));
      const u = range(p, 0.03, 0.8) * 4;
      const seg = Math.min(3, Math.floor(u));
      // la tige rejoint le nœud suivant dans le premier tiers de l'étape, la feuille prend le reste
      let draw = lerp(nodes[seg], nodes[seg + 1], easeOutCubic(clamp((u - seg) / 0.3)));
      const finish = easeOutCubic(range(p, 0.8, 0.9));
      if (u >= 4) draw = lerp(nodes[4], 1, finish);
      stem.style.strokeDashoffset = String(total * (1 - draw));
      const pt = stem.getPointAtLength(total * draw);
      tip.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      tip.style.opacity = String(1 - finish);
      leaves.forEach((leaf, i) => {
        const k = clamp((u - i - 0.24) / 0.3);
        leaf.setAttribute('transform', `scale(${Math.max(0.001, easeOutBack(k)).toFixed(3)})`);
        if (labels[i]) labels[i].style.opacity = String(easeOutCubic(k));
      });
      bloom.setAttribute('transform', `scale(${Math.max(0.001, easeOutBack(finish)).toFixed(3)})`);
      bars.forEach((b, i) => { b.style.transform = `scaleX(${clamp(u - i).toFixed(3)})`; });
      const active = Math.min(3, Math.floor(clamp(u, 0, 3.999)));
      if (active !== current) {
        current = active;
        steps.forEach((s, i) => s.classList.toggle('is-active', i === active));
        if (counter) counter.textContent = `Étape ${active + 1} sur 4`;
      }
      end?.classList.toggle('is-in', p > 0.88);
    };
  }

  /* Ligne du déroulé qui se remplit */
  const timeline = document.querySelector('[data-timeline]');
  const renderTimeline = () => {
    if (!timeline) return;
    const r = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.65 - r.top) / Math.max(1, r.height));
    timeline.style.setProperty('--fill', p.toFixed(3));
  };

  let ticking = false;
  const frame = () => { ticking = false; onScroll(); renderGrow?.(); renderTimeline(); };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  frame();

  /* Carrousel d'avis */
  document.querySelectorAll('[data-carousel]').forEach((car) => {
    const track = car.querySelector('.carousel__track');
    const items = [...track.children];
    const prev = car.querySelector('[data-prev]');
    const next = car.querySelector('[data-next]');
    const out = car.querySelector('.carousel__count');
    const step = () => items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth;
    const sync = () => {
      const i = Math.round(track.scrollLeft / step());
      if (out) out.textContent = `${String(Math.min(items.length, i + 1)).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    const go = (dir) => track.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });
    prev?.addEventListener('click', () => go(-1));
    next?.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

})();
