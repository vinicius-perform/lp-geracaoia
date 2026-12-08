/* ==========================================================================
   GERAÇÃO.IA — MOTION ENGINE & INTERACTIVE PLATFORM SHOWCASE
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. TOAST FEEDBACK SYSTEM
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-toast]');
    if (trigger) {
      if (trigger.tagName === 'A' && trigger.getAttribute('href') === '#cta-final') {
        // allow scroll to CTA while giving subtle feedback
      }
      showToast(trigger.getAttribute('data-toast'));
    }
  });

  /* ------------------------------------------------------------------------
     2. GLOBAL CURSOR SPOTLIGHT (Smooth Spring Lerp @ 60fps)
        + PER-CARD DYNAMIC SPOTLIGHT (--mx / --my)
     ------------------------------------------------------------------------ */
  const spotlight = document.getElementById('cursorSpotlight');
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (spotlight && hasFinePointer && !prefersReducedMotion) {
    let targetX = -500;
    let targetY = -500;
    let curX = -500;
    let curY = -500;
    let visible = false;
    let rafId = null;

    const animateSpotlight = () => {
      curX += (targetX - curX) * 0.13;
      curY += (targetY - curY) * 0.13;
      spotlight.style.transform = `translate3d(${curX - 170}px, ${curY - 170}px, 0)`;

      if (Math.abs(targetX - curX) > 0.3 || Math.abs(targetY - curY) > 0.3) {
        rafId = requestAnimationFrame(animateSpotlight);
      } else {
        rafId = null;
      }
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!visible) {
          visible = true;
          curX = targetX;
          curY = targetY;
          spotlight.style.opacity = '1';
        }
        if (!rafId) {
          rafId = requestAnimationFrame(animateSpotlight);
        }

        // Update local spotlight on hovered card
        const card = e.target.closest('.spotlight-card');
        if (card) {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        }
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      visible = false;
      spotlight.style.opacity = '0';
    });
  }

  /* ------------------------------------------------------------------------
     3. HERO SOLAR ECLIPSE RING — LIVING 60FPS ANIMATION + MOUSE PARALLAX
        + SCROLL-SCRUBBED PARALLAX & SPECULAR ROTATION + PHOTON PARTICLES
     ------------------------------------------------------------------------ */
  const eclipseRing = document.getElementById('eclipseRing');
  const eclipseSpecular = document.getElementById('eclipseSpecular');
  const eclipseBloom = document.getElementById('eclipseBloom');
  const eclipseCanvas = document.getElementById('eclipseCanvas');
  const navbar = document.getElementById('navbar');

  let scrollProgress = 0;
  let mouseNormX = 0;
  let mouseNormY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;

  function updateNavbarScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (navbar) navbar.classList.toggle('scrolled', y > 24);
    scrollProgress = Math.max(0, Math.min(1, y / 780));
  }

  window.addEventListener('scroll', updateNavbarScroll, { passive: true });
  updateNavbarScroll();

  if (hasFinePointer && !prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseNormX = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
        mouseNormY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  // Living 60fps Eclipse Loop (Particles + Anamorphic Crest Flare + Smooth Mouse/Scroll Parallax)
  if (!prefersReducedMotion && eclipseCanvas && eclipseRing && eclipseSpecular) {
    const ctx = eclipseCanvas.getContext('2d');
    let cw = 0;
    let ch = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resizeEclipseCanvas() {
      const rect = eclipseCanvas.getBoundingClientRect();
      cw = rect.width;
      ch = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      eclipseCanvas.width = Math.max(1, Math.floor(cw * dpr));
      eclipseCanvas.height = Math.max(1, Math.floor(ch * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeEclipseCanvas();
    window.addEventListener('resize', resizeEclipseCanvas, { passive: true });

    // Spawn luminous golden embers / photons along the upper solar arc
    const PARTICLE_COUNT = 54;
    const particles = [];

    function spawnParticle(randomAge = false) {
      // Arc centered near bottom of canvas; upper visible crest spans -62deg..+62deg from top (-PI/2)
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.95;
      const radiusOffset = (Math.random() - 0.5) * 44;
      const life = 2.2 + Math.random() * 3.4;
      return {
        angle,
        radiusOffset,
        age: randomAge ? Math.random() * life : 0,
        life,
        size: 1.0 + Math.random() * 2.1,
        driftSpeed: 10 + Math.random() * 22,
        wobbleFreq: 1.2 + Math.random() * 2.2,
        wobbleAmp: 4 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        warmth: Math.random() // 0 = pale white-gold, 1 = pure #F4D647
      };
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(spawnParticle(true));
    }

    let lastTime = performance.now();
    let heroInView = true;

    if ('IntersectionObserver' in window) {
      const heroVisObserver = new IntersectionObserver(
        (entries) => {
          heroInView = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0 }
      );
      const heroEl = document.getElementById('inicio');
      if (heroEl) heroVisObserver.observe(heroEl);
    }

    function renderEclipseFrame(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      if (heroInView) {
        // 1. Smooth Mouse + Scroll Parallax on the 3D Ring & Corona
        smoothMouseX += (mouseNormX - smoothMouseX) * 0.06;
        smoothMouseY += (mouseNormY - smoothMouseY) * 0.06;

        const parallaxY = scrollProgress * 84 + smoothMouseY * 7;
        const parallaxX = smoothMouseX * 16;
        const breatheScale = Math.sin(t * 1.15) * 0.008;
        const scale = 1 + scrollProgress * 0.085 + breatheScale;
        const specRot = -18 + scrollProgress * 56 + smoothMouseX * 14 + Math.sin(t * 0.7) * 8;

        eclipseRing.style.transform = `translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        eclipseSpecular.style.transform = `rotate(${specRot.toFixed(1)}deg)`;

        if (eclipseBloom) {
          const bloomX = parallaxX * 1.35;
          const bloomY = scrollProgress * 48 + smoothMouseY * 10;
          const bloomOpacity = Math.max(0.45, 1 - scrollProgress * 0.35);
          eclipseBloom.style.transform = `translate3d(calc(-50% + ${bloomX.toFixed(1)}px), ${bloomY.toFixed(1)}px, 0)`;
          eclipseBloom.style.opacity = bloomOpacity.toFixed(3);
        }

        // 2. Canvas Particles & Gliding Anamorphic Crest Flare
        ctx.clearRect(0, 0, cw, ch);
        const isSmall = window.innerWidth <= 640;
        const baseR = isSmall ? 260 : 380;
        const ringR = baseR * scale;
        const cx = cw / 2 + parallaxX;
        // Ring wrapper transform-origin is center (78 + baseR from canvas top)
        const cy = 78 + baseR + parallaxY;

        // Gliding specular lens flare along the upper crest (-38deg .. +38deg)
        const flareAngle = -Math.PI / 2 + Math.sin(t * 0.58) * 0.52 + smoothMouseX * 0.16;
        const fx = cx + Math.cos(flareAngle) * (ringR - 3);
        const fy = cy + Math.sin(flareAngle) * (ringR - 3);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Horizontal anamorphic light streak on the crest
        const streakW = isSmall ? 120 : 195;
        const streakGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, streakW);
        streakGrad.addColorStop(0, 'rgba(255, 253, 232, 0.85)');
        streakGrad.addColorStop(0.18, 'rgba(244, 214, 71, 0.45)');
        streakGrad.addColorStop(0.55, 'rgba(244, 214, 71, 0.08)');
        streakGrad.addColorStop(1, 'rgba(244, 214, 71, 0)');

        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(flareAngle + Math.PI / 2);
        ctx.scale(1.65, 0.24);
        ctx.fillStyle = streakGrad;
        ctx.beginPath();
        ctx.arc(0, 0, streakW * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Hot core glint
        const coreGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, 34);
        coreGrad.addColorStop(0, 'rgba(255, 255, 245, 0.95)');
        coreGrad.addColorStop(0.35, 'rgba(244, 214, 71, 0.42)');
        coreGrad.addColorStop(1, 'rgba(244, 214, 71, 0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(fx, fy, 34, 0, Math.PI * 2);
        ctx.fill();

        // Update & draw rising golden micro-photons
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.age += dt;
          if (p.age >= p.life) {
            particles[i] = spawnParticle(false);
            continue;
          }

          const norm = p.age / p.life; // 0..1
          // Smooth fade-in then fade-out envelope
          const alpha = Math.sin(norm * Math.PI) * (0.45 + 0.45 * Math.sin(t * 4.5 + p.phase));
          const baseR = ringR + p.radiusOffset;
          const bx = cx + Math.cos(p.angle) * baseR;
          const by = cy + Math.sin(p.angle) * baseR;

          // Drift upward & gently outward along tangent/normal
          const px = bx + Math.sin(p.age * p.wobbleFreq + p.phase) * p.wobbleAmp;
          const py = by - p.age * p.driftSpeed;

          // Clip gently above the dashboard seam
          if (py > ch - 26 || py < 6) continue;

          const r = p.size * (1 - norm * 0.35);
          const color = p.warmth > 0.45
            ? `rgba(244, 214, 71, ${(alpha * 0.9).toFixed(3)})`
            : `rgba(255, 250, 220, ${(alpha * 0.95).toFixed(3)})`;

          // Soft glow halo around larger embers
          if (r > 1.5) {
            const halo = ctx.createRadialGradient(px, py, 0, px, py, r * 4.2);
            halo.addColorStop(0, color);
            halo.addColorStop(1, 'rgba(244, 214, 71, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(px, py, r * 4.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      requestAnimationFrame(renderEclipseFrame);
    }

    requestAnimationFrame(renderEclipseFrame);
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-TRIGGERED SECTION REVEALS (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. NAVBAR ACTIVE SECTION SPY & MOBILE MENU
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE 6-TAB GERAÇÃO.IA PLATFORM SHOWCASE
     ------------------------------------------------------------------------ */
  const dashBody = document.getElementById('dashBody');
  const dashTabs = document.querySelectorAll('[data-dash-tab]');

  const solutionsCatalog = [
    { ico: '✦', tone: 'y', name: 'Agente Comercial', dept: 'Vendas', desc: 'Qualificação e atendimento automático 24/7.' },
    { ico: '▥', tone: 'b', name: 'Analista de Dados', dept: 'Dados', desc: 'Relatórios executivos e insights em segundos.' },
    { ico: '⌁', tone: 'g', name: 'Triagem de Leads', dept: 'Comercial', desc: 'Classificação inteligente e roteamento no CRM.' },
    { ico: '▤', tone: 'y', name: 'Gerador de Conteúdo', dept: 'Marketing', desc: 'Textos, campanhas e planejamento editorial.' },
    { ico: '◇', tone: 'b', name: 'Assistente Financeiro', dept: 'Financeiro', desc: 'Organização de notas, fluxos e conciliações.' },
    { ico: '⌘', tone: 'g', name: 'Automação Operacional', dept: 'Operações', desc: 'Integração entre planilhas, ERP e WhatsApp.' }
  ];

  const weeklyBars = [
    { label: 'S1', a: 48, b: 26 },
    { label: 'S2', a: 34, b: 44 },
    { label: 'S3', a: 58, b: 36 },
    { label: 'S4', a: 42, b: 22 },
    { label: 'S5', a: 76, b: 40 },
    { label: 'S6', a: 54, b: 48 },
    { label: 'S7', a: 92, b: 52 }
  ];

  function sparkSVG(path, stroke = '#B5B5B1') {
    return `
      <svg class="kpi-spark" viewBox="0 0 90 28" fill="none" aria-hidden="true">
        <path d="${path}" stroke="${stroke}" stroke-opacity="0.78" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
  }

  function renderOverview() {
    const topSolutions = solutionsCatalog.slice(0, 3);
    return `
      <div class="dash-head">
        <div>
          <h2>Olá, Kayo. Vamos evoluir?</h2>
          <p class="dash-head-sub">Acompanhe sua jornada de transformação com inteligência artificial.</p>
        </div>
        <button class="dash-pill-btn" data-switch-tab="scan">+ Iniciar diagnóstico ↗</button>
      </div>

      <div class="dash-kpi-grid">
        <div class="dash-kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Horas economizadas</span>
            <span class="kpi-delta pos">↗ +12%</span>
          </div>
          <div class="kpi-bottom">
            <span class="kpi-val">24h</span>
            ${sparkSVG('M2 22 C14 20, 20 11, 32 14 C44 17, 50 9, 64 11 C74 13, 80 6, 88 5', '#73D6A1')}
          </div>
        </div>

        <div class="dash-kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Soluções ativas</span>
            <span class="kpi-delta pos">↗ +33%</span>
          </div>
          <div class="kpi-bottom">
            <span class="kpi-val">04</span>
            ${sparkSVG('M2 24 C16 22, 22 18, 36 16 C48 15, 56 12, 70 8 C78 6, 84 7, 88 4', '#F4D647')}
          </div>
        </div>

        <div class="dash-kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">AI Academy</span>
            <span class="kpi-delta brand">6 / 10 aulas</span>
          </div>
          <div class="kpi-bottom">
            <span class="kpi-val">60%</span>
            ${sparkSVG('M2 23 C14 21, 26 16, 40 16 C52 16, 62 11, 74 10 C80 9, 84 8, 88 6', '#F4D647')}
          </div>
        </div>

        <div class="dash-kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Economia estimada</span>
            <span class="kpi-delta pos">↗ +18%</span>
          </div>
          <div class="kpi-bottom">
            <span class="kpi-val">R$ 1.200</span>
            ${sparkSVG('M2 24 C14 23, 22 15, 34 18 C48 21, 56 10, 68 8 C78 6, 83 5, 88 3', '#73D6A1')}
          </div>
        </div>
      </div>

      <div class="dash-widgets-grid">
        <div class="dash-widget">
          <div class="widget-title">Soluções prontas para implementar</div>
          <div class="widget-sub">Ative agentes plug-and-play nos departamentos prioritários.</div>
          <div class="sol-rows">
            ${topSolutions
              .map(
                (s) => `
              <div class="sol-row">
                <div class="sol-left">
                  <span class="sol-ico ${s.tone}">${s.ico}</span>
                  <div>
                    <div class="sol-name">${s.name}</div>
                    <div class="sol-dept">${s.dept}</div>
                  </div>
                </div>
                <button class="sol-action" data-toast="${s.name} ativado no workspace demonstrativo.">Ativar solução</button>
              </div>`
              )
              .join('')}
          </div>
          <div class="widget-foot">
            <span>3 de 6 soluções em destaque</span>
            <button class="sol-action" data-switch-tab="solutions">Ver catálogo completo →</button>
          </div>
        </div>

        <div class="dash-widget">
          <div class="widget-title">Horas economizadas por semana</div>
          <div class="widget-sub">Comparativo entre ganho atual (amarelo) e meta base da equipe.</div>
          <div class="bar-chart-area">
            <div class="bar-y-axis">
              <span>30h</span>
              <span>20h</span>
              <span>10h</span>
              <span>0</span>
            </div>
            <div class="bar-columns">
              ${weeklyBars
                .map(
                  (w) => `
                <div class="bar-group" title="${w.label}: ${Math.round((w.a / 100) * 30)}h economizadas">
                  <div class="bar-pair">
                    <span class="bar-fill primary" style="height:${w.a}%"></span>
                    <span class="bar-fill secondary" style="height:${w.b}%"></span>
                  </div>
                  <span class="bar-label">${w.label}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>
          <div class="widget-foot">
            <span>Este trimestre · Pro</span>
            <span style="color:var(--brand);font-weight:600;">+24h/mês acumuladas</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderAcademy() {
    return `
      <div class="dash-head">
        <div>
          <h2>Sua universidade de IA</h2>
          <p class="dash-head-sub">Aprenda no seu ritmo, com trilhas práticas por departamento.</p>
        </div>
        <button class="dash-pill-btn" data-switch-tab="overview">← Voltar à Visão Geral</button>
      </div>
      <div class="sub-grid-3">
        <div class="sub-card">
          <span class="sub-card-ico">▶</span>
          <h4>Fundamentos de IA</h4>
          <p>6 de 10 aulas concluídas · Transforme conhecimento em execução diária.</p>
          <div class="progress-bar"><i style="width:60%"></i></div>
          <span class="sub-tag">60% concluído</span>
        </div>
        <div class="sub-card">
          <span class="sub-card-ico">↗</span>
          <h4>IA para vendas</h4>
          <p>Agentes comerciais, qualificação de leads e playbooks de fechamento.</p>
          <div class="progress-bar"><i style="width:25%"></i></div>
          <span class="sub-tag">8 aulas · Comercial</span>
        </div>
        <div class="sub-card">
          <span class="sub-card-ico">⌘</span>
          <h4>Automação de processos</h4>
          <p>Integrações inteligentes, fluxos autônomos e produtividade entre áreas.</p>
          <div class="progress-bar"><i style="width:10%"></i></div>
          <span class="sub-tag">12 aulas · Operações</span>
        </div>
      </div>
    `;
  }

  function renderSolutions() {
    return `
      <div class="dash-head">
        <div>
          <h2>Soluções prontas para implementar</h2>
          <p class="dash-head-sub">Busque e ative agentes de IA validados para a sua operação.</p>
        </div>
        <button class="dash-pill-btn" data-switch-tab="overview">← Visão Geral</button>
      </div>
      <input class="dash-input" id="solSearchInput" type="search" placeholder="Buscar por departamento ou solução (ex.: vendas, dados, financeiro)..." aria-label="Buscar solução" />
      <div class="sub-grid-3" id="solCatalogGrid">
        ${solutionsCatalog
          .map(
            (s) => `
          <div class="sub-card" data-search="${(s.name + ' ' + s.dept + ' ' + s.desc).toLowerCase()}">
            <span class="sub-card-ico">${s.ico}</span>
            <h4>${s.name}</h4>
            <p>${s.desc}</p>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px;">
              <span class="sub-tag">${s.dept}</span>
              <button class="sol-action" data-toast="${s.name} pronto para implantação.">Ativar</button>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderAdvisor() {
    return `
      <div class="dash-head">
        <div>
          <h2>AI Advisor · Seu consultor de IA</h2>
          <p class="dash-head-sub">Explore oportunidades práticas e tire dúvidas sobre processos da empresa.</p>
        </div>
        <button class="dash-pill-btn" data-switch-tab="overview">← Visão Geral</button>
      </div>
      <div class="chat-box" id="advisorChatBox">
        <div class="chat-bubble">Olá! Sou o <strong>AI Advisor</strong>. Qual processo da sua empresa você gostaria de acelerar com IA hoje?</div>
        <div class="chat-bubble me">Quero automatizar meu atendimento e triagem comercial.</div>
        <div class="chat-bubble">Ótima prioridade. Podemos começar com o módulo <strong>Triagem de Leads</strong> + <strong>Agente Comercial</strong> para mapear dúvidas recorrentes, qualificar oportunidades em 30 segundos e alimentar seu CRM automaticamente.</div>
      </div>
      <form class="chat-form" id="advisorForm">
        <input class="dash-input" id="advisorInput" required placeholder="Pergunte ao consultor (ex.: como reduzir tempo no financeiro?)" aria-label="Mensagem ao AI Advisor" />
        <button type="submit" class="btn btn-primary btn-sm">Enviar ↑</button>
      </form>
    `;
  }

  function renderScan() {
    return `
      <div class="dash-head">
        <div>
          <h2>AI Scan · Diagnóstico de maturidade</h2>
          <p class="dash-head-sub">Simule seu diagnóstico e visualize um exemplo imediato de AI Roadmap (90 dias).</p>
        </div>
        <button class="dash-pill-btn" data-switch-tab="overview">← Visão Geral</button>
      </div>
      <div class="scan-form-grid">
        <div class="scan-field">
          <label for="scanSize">Quantos colaboradores sua empresa possui?</label>
          <select id="scanSize">
            <option value="Starter">1 a 10 colaboradores</option>
            <option value="Pro" selected>11 a 50 colaboradores</option>
            <option value="Pro">51 a 200 colaboradores</option>
            <option value="Enterprise">Mais de 200 colaboradores</option>
          </select>
        </div>
        <div class="scan-field">
          <label for="scanArea">Qual área é prioridade hoje?</label>
          <select id="scanArea">
            <option value="Comercial">Comercial e Vendas</option>
            <option value="Marketing">Marketing e Conteúdo</option>
            <option value="Financeiro">Financeiro</option>
            <option value="Operações">Operações e Processos</option>
          </select>
        </div>
        <div class="scan-result-box" id="scanRoadmapPreview">
          <div class="sub-card">
            <span class="sub-tag">0–30 DIAS · PRIORIDADE</span>
            <h4>Onboarding &amp; 1ª Solução</h4>
            <p>Diagnóstico completo na área Comercial e implantação do Agente de Triagem.</p>
          </div>
          <div class="sub-card">
            <span class="sub-tag">31–60 DIAS · ESCALA</span>
            <h4>Capacitação da Equipe</h4>
            <p>Trilha AI Academy dedicada + mentorias semanais para multiplicadores internos.</p>
          </div>
          <div class="sub-card">
            <span class="sub-tag">61–90 DIAS · ROI</span>
            <h4>AI Performance &amp; Otimização</h4>
            <p>Medição de horas economizadas, ajustes finos e plano de expansão para novas áreas.</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderPerformance() {
    return `
      <div class="dash-head">
        <div>
          <h2>AI Performance · Resultados da implementação</h2>
          <p class="dash-head-sub">Indicadores demonstrativos de produtividade e retorno financeiro mensal.</p>
        </div>
        <button class="dash-pill-btn" data-switch-tab="overview">← Visão Geral</button>
      </div>
      <div class="sub-grid-3" style="margin-bottom:18px;">
        <div class="dash-kpi-card">
          <span class="kpi-label">Horas economizadas</span>
          <div class="kpi-val" style="margin:10px 0 6px;">24h</div>
          <span class="kpi-delta pos">↑ +12% neste mês</span>
        </div>
        <div class="dash-kpi-card">
          <span class="kpi-label">Soluções em operação</span>
          <div class="kpi-val" style="margin:10px 0 6px;">04</div>
          <span class="kpi-delta brand">100% monitoradas</span>
        </div>
        <div class="dash-kpi-card">
          <span class="kpi-label">Economia estimada</span>
          <div class="kpi-val" style="margin:10px 0 6px;">R$ 1.200</div>
          <span class="kpi-delta pos">↑ +18% vs mês anterior</span>
        </div>
      </div>
      <div class="dash-widget">
        <div class="widget-title">Evolução semanal de produtividade</div>
        <div class="widget-sub">Semanas 1 a 4 após implantação assistida no plano Pro.</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:18px;height:140px;align-items:end;padding-top:10px;">
          ${[
            { s: 'Semana 1', pct: 38, h: '4h' },
            { s: 'Semana 2', pct: 62, h: '6.5h' },
            { s: 'Semana 3', pct: 54, h: '5.5h' },
            { s: 'Semana 4', pct: 94, h: '8h' }
          ]
            .map(
              (item) => `
            <div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:8px;">
              <span style="font-size:11px;font-weight:700;color:var(--brand);">${item.h}</span>
              <div style="width:100%;max-width:64px;height:${item.pct}%;border-radius:8px 8px 2px 2px;background:linear-gradient(180deg,#FAE475 0%,var(--brand) 100%);box-shadow:0 0 18px rgba(244,214,71,0.28);"></div>
              <span style="font-size:11px;color:var(--muted-dim);">${item.s}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  const tabRenderers = {
    overview: renderOverview,
    academy: renderAcademy,
    solutions: renderSolutions,
    advisor: renderAdvisor,
    scan: renderScan,
    performance: renderPerformance
  };

  function bindDynamicTabControls(tabName) {
    if (tabName === 'solutions') {
      const searchInput = document.getElementById('solSearchInput');
      const cards = document.querySelectorAll('#solCatalogGrid .sub-card');
      if (searchInput) {
        searchInput.addEventListener('input', () => {
          const q = searchInput.value.trim().toLowerCase();
          cards.forEach((card) => {
            card.style.display = card.dataset.search.includes(q) ? 'flex' : 'none';
          });
        });
      }
    }

    if (tabName === 'advisor') {
      const form = document.getElementById('advisorForm');
      const input = document.getElementById('advisorInput');
      const chatBox = document.getElementById('advisorChatBox');
      if (form && input && chatBox) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const msg = input.value.trim();
          if (!msg) return;

          const userBubble = document.createElement('div');
          userBubble.className = 'chat-bubble me';
          userBubble.textContent = msg;
          chatBox.appendChild(userBubble);

          const replyBubble = document.createElement('div');
          replyBubble.className = 'chat-bubble';
          replyBubble.innerHTML = `Excelente ponto! No workspace <strong>Geração.IA</strong>, mapeamos "${msg.replace(/</g, '&lt;')}" no <strong>AI Scan</strong> e conectamos um fluxo pronto do <strong>AI Solutions</strong> em menos de 30 dias.`;
          chatBox.appendChild(replyBubble);

          input.value = '';
          chatBox.scrollTop = chatBox.scrollHeight;
        });
      }
    }

    if (tabName === 'scan') {
      const sizeSel = document.getElementById('scanSize');
      const areaSel = document.getElementById('scanArea');
      const preview = document.getElementById('scanRoadmapPreview');
      const updateScan = () => {
        if (!sizeSel || !areaSel || !preview) return;
        const area = areaSel.value;
        const recPlan = sizeSel.value;
        const firstCardP = preview.querySelector('.sub-card p');
        if (firstCardP) {
          firstCardP.textContent = `Diagnóstico em ${area}, onboarding guiado e 1ª solução ativa (recomendação inicial: plano ${recPlan}).`;
        }
      };
      sizeSel?.addEventListener('change', updateScan);
      areaSel?.addEventListener('change', updateScan);
    }
  }

  function switchDashTab(tabName, instant = false) {
    if (!dashBody || !tabRenderers[tabName]) return;

    dashTabs.forEach((btn) => {
      const active = btn.dataset.dashTab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (instant) {
      dashBody.innerHTML = tabRenderers[tabName]();
      bindDynamicTabControls(tabName);
      return;
    }

    dashBody.classList.add('switching');
    setTimeout(() => {
      dashBody.innerHTML = tabRenderers[tabName]();
      bindDynamicTabControls(tabName);
      dashBody.classList.remove('switching');
    }, 140);
  }

  dashTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchDashTab(btn.dataset.dashTab));
  });

  // Delegated switching from inside dashboard & page links ([data-switch-tab], [data-jump-tab])
  document.addEventListener('click', (e) => {
    const innerSwitch = e.target.closest('[data-switch-tab]');
    if (innerSwitch) {
      switchDashTab(innerSwitch.dataset.switchTab);
    }

    const jumpTab = e.target.closest('[data-jump-tab]');
    if (jumpTab) {
      const targetTab = jumpTab.dataset.jumpTab;
      switchDashTab(targetTab);
    }
  });

  // Initial render of Overview dashboard
  switchDashTab('overview', true);

  /* ------------------------------------------------------------------------
     7. FINAL CTA FORM HANDLER
     ------------------------------------------------------------------------ */
  const ctaForm = document.getElementById('ctaForm');
  const ctaEmail = document.getElementById('ctaEmail');

  if (ctaForm && ctaEmail) {
    ctaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = ctaEmail.value.trim();
      if (!email) return;
      showToast(`Diagnóstico solicitado para ${email}! Verifique sua caixa de entrada.`);
      ctaEmail.value = '';
    });
  }
})();
