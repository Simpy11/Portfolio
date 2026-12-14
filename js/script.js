(() => {
  const RESUME_PDF_PATH = 'assets/resume/resume.pdf';
  const introReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let customCursorElement = null;
  const createOpening = () => {
    let alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem('simpyIntroDismissed') === '1'; } catch (_) { /* Storage may be disabled. */ }
    if (introReducedMotion || alreadySeen) {
      document.documentElement.classList.remove('cinematic-pending');
      return;
    }
    const screen = document.createElement('div');
    const openingStartedAt = performance.now();
    screen.className = 'intro-cinematic';
    screen.classList.add('intro-boot','intro-emerge','intro-tunnel');
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    screen.setAttribute('aria-label', 'Portfolio introduction');
    screen.innerHTML = '<div class="intro-grain" aria-hidden="true"></div><canvas class="intro-webgl" aria-hidden="true"></canvas><div class="intro-css-tunnel" aria-hidden="true"></div><div class="intro-status intro-status-left"><span>BOOT / SIMPY.OS</span><b>INTERACTIVE PORTFOLIO</b></div><div class="intro-status intro-status-right"><span>BHUBANESWAR, IN</span><b class="intro-clock">00:00:00</b></div><div class="intro-terminal"><span class="terminal-mark">&gt;</span><span class="terminal-copy">INITIALIZING DEVELOPER PROFILE</span><i></i><div class="terminal-load"><b></b></div></div><div class="intro-copy"><p class="intro-kicker">FULL-STACK DEVELOPER&nbsp; / &nbsp;SOFTWARE DEVELOPER</p><h1 data-glitch="SIMPY JAISWAL">SIMPY JAISWAL</h1><p class="intro-tagline">Building digital experiences through code and creativity.</p><div class="intro-meta"><span>BASED IN INDIA</span><span>JAVASCRIPT / PYTHON / JAVA</span><span>FRONTEND / BACKEND / DATABASE</span><span>AVAILABLE FOR OPPORTUNITIES</span></div></div><div class="intro-bottom"><span>PORTFOLIO / 2026</span><span>MOVE YOUR POINTER THROUGH THE TYPE</span><button type="button" class="intro-skip">SKIP INTRO <b>↗</b></button></div>';
    const fallbackTunnel = screen.querySelector('.intro-css-tunnel');
    for (let i=0;i<11;i++) {
      const layer=document.createElement('span');
      layer.textContent='SIMPY JAISWAL';
      layer.style.setProperty('--tunnel-index', i);
      layer.style.setProperty('--tunnel-delay', `${i * -.38}s`);
      fallbackTunnel.append(layer);
    }
    document.body.prepend(screen);
    const main = document.querySelector('#main');
    const header = document.querySelector('.topbar');
    const footer = document.querySelector('.footer');
    [main, header, footer].filter(Boolean).forEach(node => { node.inert = true; });
    document.body.classList.add('intro-active');
    let introOpen = true;
    let renderer = null;
    let sceneCleanup = () => {};
    const timers = [];
    const skip = screen.querySelector('.intro-skip');
    const finish = () => {
      if (!introOpen) return;
      introOpen = false;
      try { sessionStorage.setItem('simpyIntroDismissed', '1'); } catch (_) { /* The intro still closes if storage is disabled. */ }
      timers.forEach(clearTimeout);
      screen.classList.add('intro-exit');
      screen.setAttribute('aria-hidden', 'true');
      document.removeEventListener('keydown', onKey);
      sceneCleanup();
      window.setTimeout(() => {
        screen.remove();
        [main, header, footer].filter(Boolean).forEach(node => { node.inert = false; });
        document.body.classList.remove('intro-active');
        document.documentElement.classList.remove('cinematic-pending');
        if (customCursorElement && !introReducedMotion) document.documentElement.classList.add('custom-cursor-on');
      }, 850);
    };
    const onKey = event => { if (event.key === 'Escape') { event.preventDefault(); finish(); } };
    skip.addEventListener('click', finish);
    document.addEventListener('keydown', onKey);
    const phases = [[20,'intro-boot'],[440,'intro-tunnel'],[1220,'intro-resolve'],[1850,'intro-identity'],[2700,'intro-exit']];
    phases.forEach(([delay, name]) => timers.push(window.setTimeout(() => {
      if (name === 'intro-exit') finish(); else if (introOpen) screen.classList.add(name);
    }, innerWidth < 680 ? Math.round(delay * .78) : delay)));
    const clock = screen.querySelector('.intro-clock');
    const now = new Date();
    clock.textContent = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
    if (innerWidth < 680) screen.classList.add('intro-mobile');

    // Import Three.js only for the intro; the CSS typography tunnel is the offline/WebGL fallback.
    if (innerWidth >= 680) {
      import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(THREE => {
        if (!introOpen || introReducedMotion) return;
        try {
          const canvas = screen.querySelector('.intro-webgl');
          renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
          renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
          renderer.setSize(innerWidth, innerHeight, false);
          renderer.setClearColor(0x000000, 0);
          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, .1, 180);
          camera.position.set(0, 0, 13);
          const makeTexture = (text, size) => {
            const textureCanvas = document.createElement('canvas');
            textureCanvas.width = 1024; textureCanvas.height = 220;
            const context = textureCanvas.getContext('2d');
            context.clearRect(0, 0, 1024, 220);
            context.textAlign = 'center'; context.textBaseline = 'middle';
            context.font = `800 ${size}px Manrope, Arial, sans-serif`;
            context.shadowColor = 'rgba(235,240,255,.28)'; context.shadowBlur = 20;
            context.fillStyle = '#f4f3ef'; context.fillText(text, 512, 110, 1000);
            const texture = new THREE.CanvasTexture(textureCanvas);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            texture.generateMipmaps = true;
            return texture;
          };
          const nameTexture = makeTexture('SIMPY JAISWAL', 142);
          const roleTexture = makeTexture('FULL-STACK DEVELOPER', 92);
          const geometry = new THREE.PlaneGeometry(19, 3.7, 48, 16);
          const vertexShader = 'uniform float uTime; uniform vec2 uMouse; uniform float uDistort; varying vec2 vUv; void main(){vUv=uv; vec3 p=position; float wave=sin(uv.y*18.0+uTime*1.35+uMouse.x*4.0); p.z += wave*uDistort*(0.16+0.34*sin(uv.x*3.14159)); p.x += sin(uv.y*6.0+uTime*.8)*uDistort*.07; p.y += sin(uv.x*8.0+uTime+uMouse.y*3.0)*uDistort*.035; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }';
          const fragmentShader = 'uniform sampler2D uMap; uniform float uTime; uniform vec2 uMouse; uniform float uDistort; uniform float uOpacity; varying vec2 vUv; void main(){float wave=sin(vUv.y*34.0+uTime*2.2+uMouse.x*5.0); float shift=(.0012+uDistort*.0035)*wave; vec4 base=texture2D(uMap,vUv); float red=texture2D(uMap,vUv+vec2(shift,0.0)).a; float blue=texture2D(uMap,vUv-vec2(shift,0.0)).a; float a=max(base.a,max(red,blue))*uOpacity; vec3 rgb=vec3(red,base.a,blue); rgb=mix(base.rgb,rgb,.32+uDistort*.28); gl_FragColor=vec4(rgb,a); }';
          const meshes = [];
          for (let i=0;i<18;i++) {
            const role = i % 5 === 3;
            const material = new THREE.ShaderMaterial({
              uniforms:{uMap:{value:role?roleTexture:nameTexture},uTime:{value:0},uMouse:{value:new THREE.Vector2()},uDistort:{value:.2},uOpacity:{value:1}},
              vertexShader,fragmentShader,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending
            });
            const mesh = new THREE.Mesh(geometry,material);
            mesh.position.set(Math.sin(i*1.7)*.65,Math.cos(i*1.31)*.38,-i*4.25);
            mesh.rotation.set(Math.sin(i*.43)*.08,Math.cos(i*.37)*.11,Math.sin(i*.7)*.045);
            mesh.scale.setScalar(1 + (i%4)*.09);
            scene.add(mesh); meshes.push(mesh);
          }
          screen.classList.add('webgl-ready');
          let frame=0; let visible=!document.hidden; let lastTime=0;
          const mouse=new THREE.Vector2(); const targetMouse=new THREE.Vector2();
          const startTime=openingStartedAt;
          const onPointer=event=>{targetMouse.set((event.clientX/innerWidth-.5)*2,(.5-event.clientY/innerHeight)*2);};
          const onResize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight,false);};
          const render=time=>{
            if(!introOpen||!visible)return;
            if(time-lastTime<15){frame=requestAnimationFrame(render);return;}
            lastTime=time;
            const elapsed=(time-startTime)/1000;
            const progress=Math.min(elapsed/2.65,1);
            const intensity=elapsed<1.15?1:elapsed<1.75?Math.max(.08,1-(elapsed-1.15)/.6):.04;
            mouse.lerp(targetMouse,.055);
            camera.position.z=13-progress*71;
            camera.position.x+=(mouse.x*.38-camera.position.x)*.025;
            camera.position.y+=(mouse.y*.22-camera.position.y)*.025;
            camera.rotation.z=Math.sin(elapsed*.2)*.008;
            meshes.forEach((mesh,i)=>{
              const wave=Math.sin(elapsed*.68+i*.58);
              mesh.position.x=Math.sin(i*1.7+elapsed*.13)*(.65+Math.abs(mouse.x)*.38)+mouse.x*.3;
              mesh.position.y=Math.cos(i*1.31+elapsed*.12)*.38+wave*.13;
              mesh.rotation.z=Math.sin(i*.7+elapsed*.24)*(.045+intensity*.04);
              const u=mesh.material.uniforms;
              u.uTime.value=elapsed;u.uMouse.value.copy(mouse);u.uDistort.value=intensity*(.38+Math.sin(elapsed*2+i)*.16);
              u.uOpacity.value=elapsed<1.2?.72+Math.sin(i*3.1+elapsed*30)*.12:elapsed<1.85?Math.max(.01,.84-(elapsed-1.2)*1.25):.02;
            });
            renderer.render(scene,camera);
            frame=requestAnimationFrame(render);
          };
          const onVisibility=()=>{visible=!document.hidden;if(!visible&&frame){cancelAnimationFrame(frame);frame=0;}else if(visible&&!frame)frame=requestAnimationFrame(render);};
          window.addEventListener('pointermove',onPointer,{passive:true});
          window.addEventListener('resize',onResize,{passive:true});
          document.addEventListener('visibilitychange',onVisibility);
          frame=requestAnimationFrame(render);
          sceneCleanup=()=>{
            cancelAnimationFrame(frame);window.removeEventListener('pointermove',onPointer);window.removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onVisibility);
            meshes.forEach(mesh=>mesh.material.dispose());geometry.dispose();nameTexture.dispose();roleTexture.dispose();renderer.dispose();renderer=null;
          };
        } catch (_) {
          if(renderer){renderer.dispose();renderer=null;}
          screen.classList.remove('webgl-ready');
        }
      }).catch(() => { /* CSS tunnel remains visible if Three.js cannot load. */ });
    }
  };
  createOpening();

  const skillsBlock = document.querySelector('.skills-block');
  if (skillsBlock) skillsBlock.id = 'skills';
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const links = [...document.querySelectorAll('#navigation a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id], #skills')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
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
  const sectionCount = document.querySelector('.socials span');
  if (sectionCount) sectionCount.textContent = '01 / 07';
  const resumeSection = document.querySelector('#resume');
  const resumeView = document.querySelector('[data-resume-view]');
  const resumeDownload = document.querySelector('[data-resume-download]');
  const resumeStage = document.querySelector('.resume-card-stage');
  const showResumeMissing = () => {
    if (!resumeStage) return;
    resumeStage.classList.add('resume-unavailable');
    const placeholder = resumeStage.querySelector('.resume-placeholder');
    if (placeholder) placeholder.hidden = false;
    [resumeView, resumeDownload].forEach(link => {
      if (!link) return;
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      link.setAttribute('tabindex', '-1');
    });
  };
  if (resumeView) resumeView.href = RESUME_PDF_PATH;
  if (resumeDownload) resumeDownload.href = RESUME_PDF_PATH;
  if (resumeSection && /^https?:$/.test(location.protocol)) {
    fetch(RESUME_PDF_PATH, { method: 'HEAD', cache: 'no-store' })
      .then(response => {
        if (response.status === 405 || response.status === 501) {
          return fetch(RESUME_PDF_PATH, { headers: { Range: 'bytes=0-0' }, cache: 'no-store' })
            .then(check => { if (!check.ok) showResumeMissing(); });
        }
        if (!response.ok) showResumeMissing();
      })
      .catch(() => { /* Keep the links during transient/offline failures. */ });
  }
  if (resumeStage && finePointer.matches && !reducedMotion) {
    const paper = resumeStage.querySelector('.resume-document');
    let resumeFrame = false; let resumeX = 0; let resumeY = 0;
    const renderResumeTilt = () => {
      paper.style.setProperty('--paper-rx', `${resumeX}deg`);
      paper.style.setProperty('--paper-ry', `${resumeY}deg`);
      resumeFrame = false;
    };
    resumeStage.addEventListener('pointermove', event => {
      const rect = resumeStage.getBoundingClientRect();
      resumeX = ((event.clientY - rect.top) / rect.height - .5) * -7;
      resumeY = ((event.clientX - rect.left) / rect.width - .5) * 10;
      if (!resumeFrame) { requestAnimationFrame(renderResumeTilt); resumeFrame = true; }
    });
    resumeStage.addEventListener('pointerleave', () => {
      resumeX = 0; resumeY = -5;
      if (!resumeFrame) { requestAnimationFrame(renderResumeTilt); resumeFrame = true; }
    });
  }

  const cards = [...document.querySelectorAll('.project-card')];
  const dialog = document.createElement('dialog');
  dialog.className = 'project-dialog';
  dialog.setAttribute('aria-labelledby', 'project-dialog-title');
  dialog.innerHTML = '<div class="dialog-layout"><div class="dialog-preview" aria-hidden="true"></div><div class="dialog-inner"><div class="dialog-top"><p class="eyebrow">PROJECT NOTES</p><button class="dialog-close" type="button" aria-label="Close project details">CLOSE / ESC&nbsp; ×</button></div><h2 id="project-dialog-title"></h2><p class="dialog-description"></p><div class="tags dialog-tags"></div><div class="dialog-actions"></div></div></div>';
  document.body.append(dialog);
  const dialogTitle = dialog.querySelector('#project-dialog-title');
  const dialogDescription = dialog.querySelector('.dialog-description');
  const dialogTags = dialog.querySelector('.dialog-tags');
  const dialogActions = dialog.querySelector('.dialog-actions');
  const dialogPreview = dialog.querySelector('.dialog-preview');
  let dialogCloseTimer = 0;
  const closeProjectDialog = () => {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    dialogCloseTimer = window.setTimeout(() => { if (dialog.open) dialog.close(); dialog.classList.remove('is-closing'); }, 420);
  };
  dialog.querySelector('.dialog-close').addEventListener('click', closeProjectDialog);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeProjectDialog(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) closeProjectDialog(); });
  dialog.addEventListener('close', () => {
    clearTimeout(dialogCloseTimer); dialog.classList.remove('is-closing');
    if (customCursorElement) { customCursorElement.style.opacity = '1'; document.documentElement.classList.add('custom-cursor-on'); }
  });
  cards.forEach(card => {
    const info = card.querySelector('.project-info');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'details-trigger';
    trigger.textContent = 'Project details ↗';
    info.append(trigger);
    trigger.addEventListener('click', () => {
      dialogPreview.replaceChildren(card.querySelector('.project-visual').cloneNode(true));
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
      dialog.classList.remove('is-closing');
      if (customCursorElement) { customCursorElement.style.opacity = '0'; document.documentElement.classList.remove('custom-cursor-on'); }
      dialog.showModal();
    });
  });

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
    }), { threshold: .12 });
    document.querySelectorAll('.section-head,.about-copy,.stat-grid,.skills-block,.timeline-item,.project-card,.foundation-card,.resume-copy,.resume-card-stage,.contact-copy,.contact-form').forEach(item => {
      item.classList.add('reveal'); revealObserver.observe(item);
    });
  }
  const heroArt = document.querySelector('.hero-art');
  if (heroArt && !document.documentElement.classList.contains('cinematic-portfolio')) {
    const scene = document.createElement('div');
    scene.className = 'hero-scene';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = '<canvas class="scene-particles"></canvas><div class="laptop-3d"><div class="laptop-screen"><div class="laptop-window"><div class="window-bar"><i></i><i></i><i></i><span>simpy.dev / projects</span></div><div class="editor"><div class="editor-rail"><b>EXPLORER</b><span>⌄ src</span><span>⌞ App.jsx</span><span>⌞ api.js</span><span>⌄ data</span><span>⌞ models.js</span></div><div class="editor-code"><b>01</b><code><em>const</em> <strong>build</strong> = <span>() =&gt; {</span></code><b>02</b><code>&nbsp;&nbsp;<em>return</em> <i>ideas</i>.map(</code><b>03</b><code>&nbsp;&nbsp;&nbsp;&nbsp;<u>problem</u> =&gt; <i>solution</i></code><b>04</b><code>&nbsp;&nbsp;);</code><b>05</b><code>}</code><b>06</b><code><strong>ship</strong>(<i>build</i>());</code></div></div><div class="window-status"><span>● main</span><span>JavaScript · UTF-8</span><span>Ln 06, Col 18</span></div></div></div><div class="laptop-hinge"></div><div class="laptop-base"><i></i></div></div><span class="tech-float tf-html">HTML5</span><span class="tech-float tf-js">JS</span><span class="tech-float tf-react">React</span><span class="tech-float tf-python">Python</span><span class="tech-float tf-css">CSS3</span><span class="tech-float tf-java">Java</span><span class="tech-float tf-node">Node.js</span><span class="tech-float tf-express">Express</span></div>';
    heroArt.prepend(scene);
    heroArt.classList.add('has-3d', 'scene-visible');
    if (finePointer.matches && !reducedMotion) {
      scene.addEventListener('pointermove', event => {
        const rect = scene.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        scene.style.setProperty('--scene-rx', `${-y * 8}deg`);
        scene.style.setProperty('--scene-ry', `${x * 11}deg`);
      });
      scene.addEventListener('pointerleave', () => {
        scene.style.setProperty('--scene-rx', '0deg');
        scene.style.setProperty('--scene-ry', '0deg');
      });
    }

    const canvas = scene.querySelector('.scene-particles');
    let ctx = null;
    try { ctx = canvas.getContext('2d', { alpha: true }); } catch (_) { /* CSS scene remains as a fallback. */ }
    if (ctx && 'IntersectionObserver' in window) {
      let sceneVisible = false;
      let frame = 0;
      let particles = [];
      const resizeCanvas = () => {
        const rect = scene.getBoundingClientRect();
        const ratio = Math.min(devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(rect.width * ratio);
        canvas.height = Math.round(rect.height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        particles = Array.from({ length: innerWidth < 700 ? 0 : 34 }, () => ({
          x: Math.random() * rect.width,
          y: Math.random() * rect.height,
          r: Math.random() * 1.7 + .5,
          v: Math.random() * .24 + .08,
          phase: Math.random() * Math.PI * 2
        }));
      };
      const drawParticles = time => {
        if (!sceneVisible || document.hidden || reducedMotion || innerWidth < 700) { frame = 0; return; }
        const w = canvas.clientWidth; const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => {
          p.y -= p.v;
          p.x += Math.sin(time * .00035 + p.phase) * .12;
          if (p.y < -3) { p.y = h + 3; p.x = Math.random() * w; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,247,221,.54)'; ctx.fill();
        });
        frame = requestAnimationFrame(drawParticles);
      };
      const startParticles = () => {
        if (sceneVisible && !document.hidden && !reducedMotion && innerWidth >= 700 && !frame) frame = requestAnimationFrame(drawParticles);
      };
      const sceneObserver = new IntersectionObserver(entries => {
        sceneVisible = entries[0].isIntersecting;
        heroArt.classList.toggle('scene-paused', !sceneVisible);
        if (!sceneVisible && frame) { cancelAnimationFrame(frame); frame = 0; }
        startParticles();
      }, { rootMargin: '100px 0px', threshold: .01 });
      sceneObserver.observe(heroArt);
      resizeCanvas();
      addEventListener('resize', resizeCanvas, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
        else startParticles();
      });
    }
    if (!ctx && 'IntersectionObserver' in window) {
      const fallbackObserver = new IntersectionObserver(entries => heroArt.classList.toggle('scene-paused', !entries[0].isIntersecting), { rootMargin: '100px 0px' });
      fallbackObserver.observe(heroArt);
    }
  }
  if (heroArt && document.documentElement.classList.contains('cinematic-portfolio')) {
    const headline = document.querySelector('.hero-copy h1');
    if (headline) {
      const lines = [['I build digital'], ['experiences'], ['that'], ['move people'], ['forward.']];
      headline.replaceChildren();
      lines.forEach((parts, index) => {
        if (index) headline.append(document.createTextNode(' '));
        const line = document.createElement('span');
        line.className = 'hero-line';
        line.style.setProperty('--line-index', index);
        if (index === 1) {
          const highlight = document.createElement('span');
          highlight.className = 'hero-highlight'; highlight.textContent = parts[0];
          line.append(highlight);
        } else line.textContent = parts[0];
        headline.append(line);
      });
    }
    heroArt.classList.add('hero-installation', 'visual-active');
    heroArt.setAttribute('role', 'img');
    heroArt.setAttribute('aria-label', 'Dimensional orange and black SJ monogram with floating labels for HTML, CSS, JavaScript, React, Python, and Node.js.');
    heroArt.innerHTML = '<div class="hero-installation" aria-hidden="true"><div class="hero-install-grid"></div><div class="hero-follow-light"></div><div class="hero-orbit hero-orbit-a"></div><div class="hero-orbit hero-orbit-b"></div><div class="hero-crosshair">+<span>00 / 03</span></div><div class="sj-object"><span class="sj-back">SJ</span><span class="sj-side">SJ</span><span class="sj-front">SJ</span><span class="sj-index">01</span></div><span class="hero-tech hero-tech-html">HTML5</span><span class="hero-tech hero-tech-css">CSS3</span><span class="hero-tech hero-tech-js">JavaScript</span><span class="hero-tech hero-tech-react">React</span><span class="hero-tech hero-tech-python">Python</span><span class="hero-tech hero-tech-node">Node.js</span><span class="hero-install-caption">FORM / FUNCTION / FEELING</span><span class="hero-install-coordinate">20°17′N&nbsp; 85°49′E</span></div>';
    const installation = heroArt.querySelector('.hero-installation');
    installation.querySelector('.hero-install-coordinate').textContent = 'ODISHA / INDIA';
    if (finePointer.matches && !reducedMotion) {
      let visualFrame = false;
      let targetX = 0; let targetY = 0;
      const paintVisual = () => {
        installation.style.setProperty('--visual-rx', `${targetY * -7}deg`);
        installation.style.setProperty('--visual-ry', `${targetX * 10}deg`);
        visualFrame = false;
      };
      installation.addEventListener('pointermove', event => {
        const rect = installation.getBoundingClientRect();
        targetX = (event.clientX - rect.left) / rect.width - .5;
        targetY = (event.clientY - rect.top) / rect.height - .5;
        installation.style.setProperty('--light-x', `${(targetX + .5) * 100}%`);
        installation.style.setProperty('--light-y', `${(targetY + .5) * 100}%`);
        if (!visualFrame) { requestAnimationFrame(paintVisual); visualFrame = true; }
      }, { passive: true });
      installation.addEventListener('pointerleave', () => {
        targetX = 0; targetY = 0;
        installation.style.setProperty('--light-x', '50%');
        installation.style.setProperty('--light-y', '46%');
        if (!visualFrame) { requestAnimationFrame(paintVisual); visualFrame = true; }
      });
    }
    if (!reducedMotion && 'IntersectionObserver' in window) {
      const visualObserver = new IntersectionObserver(entries => heroArt.classList.toggle('visual-active', entries[0].isIntersecting), { threshold: .08 });
      visualObserver.observe(heroArt);
    }
  }
  if (skillsBlock) {
    const orbit = document.createElement('div');
    orbit.className = 'skills-orbit';
    orbit.setAttribute('role', 'group');
    orbit.setAttribute('aria-label', 'Technology showcase');
    orbit.innerHTML = '<div class="skills-orbit-copy"><p class="eyebrow">A STACK IN MOTION</p><h3>Tools for the<br>whole build.</h3><p>From interface to data layer, each part has a place.</p></div><div class="orbit-stage"><div class="orbit-ring"><i></i></div><div class="orbit-center"><b>SJ</b><span>FULL-STACK<br>DEVELOPER</span></div><div class="orbit-skills"></div></div>';
    const orbitSkills = ['JavaScript', 'Python', 'Java', 'React.js', 'Node.js', 'Express.js', 'HTML5', 'CSS3', 'MySQL', 'MongoDB', 'Git', 'GitHub'];
    const orbitPositions = [[0,-126,34],[75,-104,4],[130,-38,-28],[128,52,18],[67,112,-16],[-33,124,32],[-114,72,-25],[-131,-17,14],[-85,-99,-34],[-4,-143,4],[115,-112,28],[-101,113,2]];
    const orbitList = orbit.querySelector('.orbit-skills');
    orbitSkills.forEach((label, index) => {
      const badge = document.createElement('span');
      badge.className = 'skill-chip'; badge.textContent = label;
      badge.style.setProperty('--sx', `${orbitPositions[index][0]}px`);
      badge.style.setProperty('--sy', `${orbitPositions[index][1]}px`);
      badge.style.setProperty('--sz', `${orbitPositions[index][2]}px`);
      badge.style.setProperty('--float-delay', `${index * -.31}s`);
      orbitList.append(badge);
    });
    skillsBlock.append(orbit);
    if (!reducedMotion && 'IntersectionObserver' in window) {
      const orbitObserver = new IntersectionObserver(entries => orbit.classList.toggle('motion-active', entries[0].isIntersecting), { threshold: .08 });
      orbitObserver.observe(orbit);
    }
    if (finePointer.matches && !reducedMotion) orbit.addEventListener('pointermove', event => {
      const rect = orbit.getBoundingClientRect();
      orbit.style.setProperty('--orbit-rx', `${((event.clientY - rect.top) / rect.height - .5) * -6}deg`);
      orbit.style.setProperty('--orbit-ry', `${((event.clientX - rect.left) / rect.width - .5) * 8}deg`);
    });
    orbit.addEventListener('pointerleave', () => { orbit.style.setProperty('--orbit-rx', '0deg'); orbit.style.setProperty('--orbit-ry', '0deg'); });
  }
  if (finePointer.matches && !reducedMotion) {
    const cursor = document.createElement('div');
    customCursorElement = cursor;
    cursor.className = 'custom-cursor'; cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="cursor-glow"></span><span class="cursor-point"></span>';
    document.body.append(cursor);
    if (!document.body.classList.contains('intro-active')) document.documentElement.classList.add('custom-cursor-on');
    const point = cursor.querySelector('.cursor-point'); const glow = cursor.querySelector('.cursor-glow');
    let cursorFrame = false; let cursorX = -100; let cursorY = -100;
    const placeCursor = () => {
      point.style.transform = `translate3d(${cursorX}px,${cursorY}px,0)`;
      glow.style.transform = `translate3d(${cursorX}px,${cursorY}px,0)`;
      cursorFrame = false;
    };
    document.addEventListener('pointermove', event => {
      cursorX = event.clientX; cursorY = event.clientY;
      if (!cursorFrame) { requestAnimationFrame(placeCursor); cursorFrame = true; }
      if (event.target instanceof Element) cursor.classList.toggle('cursor-hover', !!event.target.closest('a,button,.skill-chip'));
    }, { passive: true });
    document.addEventListener('pointerdown', () => cursor.classList.add('cursor-down'));
    document.addEventListener('pointerup', () => cursor.classList.remove('cursor-down'));
    document.querySelectorAll('.button,.nav-cta,.resume-button').forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        button.style.translate = `${(event.clientX - rect.left - rect.width / 2) * .065}px ${(event.clientY - rect.top - rect.height / 2) * .1}px`;
      });
      button.addEventListener('pointerleave', () => { button.style.translate = '0 0'; });
    });
    document.querySelectorAll('.project-card').forEach(card => {
      let tiltFrame = false; let tiltX = 0; let tiltY = 0;
      const applyTilt = () => {
        card.style.setProperty('--card-rx', `${tiltX}deg`);
        card.style.setProperty('--card-ry', `${tiltY}deg`);
        tiltFrame = false;
      };
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        tiltX = ((event.clientY - rect.top) / rect.height - .5) * -4.5;
        tiltY = ((event.clientX - rect.left) / rect.width - .5) * 6;
        if (!tiltFrame) { requestAnimationFrame(applyTilt); tiltFrame = true; }
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--card-rx', '0deg'); card.style.setProperty('--card-ry', '0deg');
      });
    });
  }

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

  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('tab-hidden', document.hidden);
  });

  const roleWord = document.querySelector('#role-word');
  if (roleWord && !reducedMotion) {
    const roles = ['Full-Stack Developer', 'Software Developer', 'Problem Solver'];
    let roleIndex = 0;
    let roleTimer = 0; let roleIsVisible = false;
    const cycleRole = () => {
      roleIndex = (roleIndex + 1) % roles.length;
      roleWord.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
      roleWord.textContent = roles[roleIndex];
    };
    const startRoleCycle = () => { if (!roleTimer && roleIsVisible && !document.hidden) roleTimer = setInterval(cycleRole, 2600); };
    const stopRoleCycle = () => { clearInterval(roleTimer); roleTimer = 0; };
    if ('IntersectionObserver' in window) {
      const roleObserver = new IntersectionObserver(entries => {
        roleIsVisible = entries[0].isIntersecting;
        roleIsVisible ? startRoleCycle() : stopRoleCycle();
      });
      roleObserver.observe(roleWord);
    } else { roleIsVisible = true; startRoleCycle(); }
    document.addEventListener('visibilitychange', () => document.hidden ? stopRoleCycle() : startRoleCycle());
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
