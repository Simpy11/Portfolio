(() => {
  const skillsBlock = document.querySelector('.skills-block');
  if (skillsBlock) skillsBlock.id = 'skills';
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const links = [...document.querySelectorAll('#navigation a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id], #skills')];
  const progress = document.querySelector('.progress');
  const backTop = document.querySelector('.back-top');
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('open');
    document.body.classList.remove('menu-open');
  };
  menuButton.addEventListener('click', () => {
    const opening = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(opening));
    menuButton.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', opening);
    document.body.classList.toggle('menu-open', opening);
  });
  links.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  let scrollTicking = false;
  const updateScroll = () => {
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${scrollable > 0 ? (scrollY / scrollable) * 100 : 0}%`;
    backTop.classList.toggle('visible', scrollY > 650);
    const marker = scrollY + innerHeight * 0.34;
    let active = '';
    sections.forEach(section => { if (section.offsetTop <= marker) active = section.id; });
    links.forEach(link => {
      if (link.hash === `#${active}`) link.classList.add('active');
      else link.classList.remove('active');
    });
    scrollTicking = false;
  };
  addEventListener('scroll', () => {
    if (!scrollTicking) { requestAnimationFrame(updateScroll); scrollTicking = true; }
  }, { passive: true });
  addEventListener('resize', updateScroll, { passive: true });
  updateScroll();
  backTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  document.querySelector('#year').textContent = new Date().getFullYear();

  const cards = [...document.querySelectorAll('.project-card')];
  const dialog = document.createElement('dialog');
  dialog.className = 'project-dialog';
  dialog.setAttribute('aria-labelledby', 'project-dialog-title');
  dialog.innerHTML = '<div class="dialog-inner"><div class="dialog-top"><p class="eyebrow">PROJECT NOTES</p><button class="dialog-close" type="button" aria-label="Close project details">×</button></div><h2 id="project-dialog-title"></h2><p class="dialog-description"></p><div class="tags dialog-tags"></div><div class="dialog-actions"></div></div>';
  document.body.append(dialog);
  const dialogTitle = dialog.querySelector('#project-dialog-title');
  const dialogDescription = dialog.querySelector('.dialog-description');
  const dialogTags = dialog.querySelector('.dialog-tags');
  const dialogActions = dialog.querySelector('.dialog-actions');
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  cards.forEach(card => {
    const info = card.querySelector('.project-info');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'details-trigger';
    trigger.textContent = 'Project details ↗';
    info.append(trigger);
    trigger.addEventListener('click', () => {
      const title = info.querySelector('h3').textContent.replace('↗', '').trim();
      dialogTitle.textContent = title;
      dialogDescription.textContent = info.querySelector(':scope > p:not(.award-note)')?.textContent || info.querySelector('.award-note')?.textContent || '';
      dialogTags.replaceChildren(...[...info.querySelectorAll('.tags span')].map(tag => {
        const copy = document.createElement('span'); copy.textContent = tag.textContent; return copy;
      }));
      dialogActions.replaceChildren();
      const liveLink = info.querySelector('.project-link[href^="https://"]');
      const addAction = (label, href, external = false) => {
        const link = document.createElement('a'); link.textContent = label; link.href = href;
        if (external) { link.target = '_blank'; link.rel = 'noreferrer'; }
        dialogActions.append(link);
      };
      if (liveLink) addAction('Open live demo ↗', liveLink.href, true);
      else addAction('Ask about this project ↗', `mailto:jaiswalsimpy99@gmail.com?subject=${encodeURIComponent(title)}`);
      addAction('GitHub profile ↗', 'https://github.com/simpyjaiswal', true);
      dialog.showModal();
    });
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
    }), { threshold: .12 });
    document.querySelectorAll('.timeline-item,.project-card,.foundation-card').forEach(item => {
      item.classList.add('reveal'); revealObserver.observe(item);
    });
  }
  const heroArt = document.querySelector('.hero-art');
  if (heroArt && !reducedMotion) {
    let parallaxFrame = false;
    const moveHeroArt = () => {
      const rect = heroArt.getBoundingClientRect();
      const offset = Math.max(-18, Math.min(18, (rect.top + rect.height / 2 - innerHeight / 2) * -.035));
      heroArt.style.setProperty('--hero-shift', `${offset}px`);
      parallaxFrame = false;
    };
    addEventListener('scroll', () => { if (!parallaxFrame) { requestAnimationFrame(moveHeroArt); parallaxFrame = true; } }, { passive: true });
  }

  const roleWord = document.querySelector('#role-word');
  if (roleWord && !reducedMotion) {
    const roles = ['Full-Stack Developer', 'Software Developer', 'Problem Solver'];
    let roleIndex = 0;
    setInterval(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      roleWord.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
      roleWord.textContent = roles[roleIndex];
    }, 2600);
  }

  const countElements = document.querySelectorAll('[data-count]');
  const countUp = entry => {
    const el = entry.target;
    if (!entry.isIntersecting || el.dataset.counted) return;
    el.dataset.counted = 'true';
    const target = Number(el.dataset.count);
    const decimal = Number(el.dataset.decimal || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 850;
    const start = performance.now();
    const step = now => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${(target * eased).toFixed(decimal)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    counterObserver.unobserve(el);
  };
  const counterObserver = new IntersectionObserver(entries => entries.forEach(countUp), { threshold: .5 });
  countElements.forEach(el => counterObserver.observe(el));

  const form = document.querySelector('.contact-form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = encodeURIComponent(data.get('subject'));
    const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
    location.href = `mailto:jaiswalsimpy99@gmail.com?subject=${subject}&body=${body}`;
  });
})();
