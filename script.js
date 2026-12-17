(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* =========================================================
     1. LIGHT / DARK THEME TOGGLE
     ========================================================= */
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  function syncThemeButton() {
    if (!themeToggle) return;
    const isDark = root.getAttribute('data-theme') !== 'light';
    themeToggle.setAttribute('aria-pressed', String(isDark));
  }

  syncThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
      syncThemeButton();
    });
  }

  /* =========================================================
     2. INTERACTIVE PARTICLE MESH CANVAS BACKGROUND
     ========================================================= */
  const canvas = document.getElementById('bg-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let stars = [];
    let streaks = [];
    let frame = 0;
    const mouse = { x: null, y: null, radius: 140 };

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(Math.floor((width * height) / 18000), 80);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        radius: Math.random() * 1.8 + 1,
        rgb: Math.random() > 0.35 ? '56, 189, 248' : '99, 102, 241',
      }));

      const starCount = Math.min(Math.floor((width * height) / 16000), 90);
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.3 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008,
      }));
    }

    function spawnStreak() {
      const fromTop = Math.random() > 0.35;
      const speed = 6 + Math.random() * 6;
      const angle = (Math.PI / 6) + Math.random() * (Math.PI / 6); // 30°–60° diagonal fall
      const vx = Math.cos(angle) * speed * (Math.random() > 0.25 ? 1 : -1);
      const vy = Math.sin(angle) * speed;

      streaks.push({
        x: fromTop ? Math.random() * width : (vx > 0 ? -40 : width + 40),
        y: fromTop ? -20 : Math.random() * height * 0.55,
        vx,
        vy,
        len: 75 + Math.random() * 95,
        width: 1.3 + Math.random() * 1.4,
        alpha: 0.75 + Math.random() * 0.25,
        fade: 0.008 + Math.random() * 0.006,
        hue: Math.random() > 0.35 ? '56, 189, 248' : '129, 140, 248',
      });
    }

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    for (let s = 0; s < 3; s++) spawnStreak();

    function drawCanvas() {
      ctx.clearRect(0, 0, width, height);
      frame++;
      const isLight = root.getAttribute('data-theme') === 'light';
      const lineAlphaBase = isLight ? 0.16 : 0.24;

      // Twinkling & gently drifting starfield
      for (let s = 0; s < stars.length; s++) {
        const star = stars[s];
        star.y += 0.12 + star.size * 0.08;
        if (star.y > height + 4) {
          star.y = -4;
          star.x = Math.random() * width;
        }
        const twinkle = 0.28 + 0.58 * (0.5 + 0.5 * Math.sin(frame * star.speed + star.phase));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(2, 132, 199, ${twinkle * 0.42})`
          : `rgba(224, 242, 254, ${twinkle})`;
        ctx.fill();
      }

      // Frequent falling / shooting stars with glowing heads
      if (frame % 26 === 0 && streaks.length < 7) {
        spawnStreak();
      }
      for (let k = streaks.length - 1; k >= 0; k--) {
        const st = streaks[k];
        const mag = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / mag) * st.len;
        const tailY = st.y - (st.vy / mag) * st.len;
        const alpha = isLight ? st.alpha * 0.45 : st.alpha;

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, isLight ? `rgba(2, 132, 199, ${alpha})` : `rgba(240, 249, 255, ${alpha})`);
        grad.addColorStop(0.35, `rgba(${st.hue}, ${alpha * 0.7})`);
        grad.addColorStop(1, `rgba(${st.hue}, 0)`);

        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = st.width;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Glowing star head
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.width * 1.15, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? `rgba(2, 132, 199, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();

        st.x += st.vx;
        st.y += st.vy;
        st.alpha -= st.fade;
        if (st.alpha <= 0 || st.y > height + st.len || st.x < -st.len - 60 || st.x > width + st.len + 60) {
          streaks.splice(k, 1);
        }
      }

      // Interactive constellation network
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius && dist > 0) {
            const push = (mouse.radius - dist) / mouse.radius;
            p.x += (dx / dist) * push * 1.1;
            p.y += (dy / dist) * push * 1.1;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${isLight ? 0.5 : 0.7})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 135) * lineAlphaBase})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const mdist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (mdist < 165) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - mdist / 165) * 0.35})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(drawCanvas);
    }

    drawCanvas();
  }

  /* =========================================================
     3. PARALLAX ON 3D HERO & ABOUT SPHERES
     ========================================================= */
  if (!prefersReducedMotion) {
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    window.addEventListener('mousemove', (e) => {
      const cx = (e.clientX / window.innerWidth - 0.5) * 2;
      const cy = (e.clientY / window.innerHeight - 0.5) * 2;
      parallaxEls.forEach((el) => {
        const strength = parseFloat(el.dataset.parallax || '0.03') * 320;
        el.style.marginLeft = `${cx * strength}px`;
        el.style.marginTop = `${cy * strength}px`;
      });
    }, { passive: true });
  }

  /* =========================================================
     4. MOBILE MENU & NAVIGATION
     ========================================================= */
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* =========================================================
     5. SCROLL PROGRESS, NAVBAR, ACTIVE SPY & BACK TO TOP
     ========================================================= */
  const scrollProgress = document.getElementById('scrollProgress');
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');
  const sections = document.querySelectorAll('section[id]');

  function handleScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min((scrollTop / docHeight) * 100, 100)}%`;
    }

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 30);
    }

    if (backToTop) {
      backToTop.classList.toggle('show', scrollTop > 360);
    }

    let currentId = 'home';
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 180) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* =========================================================
     6. HERO TYPEWRITER ROLE ANIMATION
     ========================================================= */
  const typedRole = document.getElementById('typedRole');
  if (typedRole && !prefersReducedMotion) {
    const roles = [
      'AI & ML Developer',
      'Associate Software Developer (Intern)',
      'Python & Web Builder',
    ];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = false;

    function tickRole() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        typedRole.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tickRole, 2000);
          return;
        }
        setTimeout(tickRole, 55);
      } else {
        charIdx--;
        typedRole.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickRole, 320);
          return;
        }
        setTimeout(tickRole, 30);
      }
    }

    setTimeout(() => {
      deleting = true;
      tickRole();
    }, 2200);
  }

  /* =========================================================
     7. TWO-COLUMN SKILL DOT-MATRIX BUILD & STAGGERED FILL
     ========================================================= */
  const skillRows = document.querySelectorAll('.skill-row[data-level]');
  skillRows.forEach((row) => {
    const container = row.querySelector('.skill-dots');
    if (!container) return;
    for (let i = 0; i < 8; i++) {
      const dot = document.createElement('span');
      dot.className = 'skill-dot';
      container.appendChild(dot);
    }
  });

  function fillSkillDots() {
    skillRows.forEach((row, rowIdx) => {
      const level = parseInt(row.dataset.level || '5', 10);
      const dots = row.querySelectorAll('.skill-dot');
      dots.forEach((dot, i) => {
        if (i < level) {
          if (prefersReducedMotion) {
            dot.classList.add('filled');
          } else {
            setTimeout(() => {
              dot.classList.add('filled');
            }, rowIdx * 45 + i * 55);
          }
        }
      });
    });
  }

  const skillsMatrix = document.getElementById('skillsMatrix');
  if (skillsMatrix && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const skillObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fillSkillDots();
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    skillObs.observe(skillsMatrix);
  } else {
    fillSkillDots();
  }

  /* =========================================================
     8. SKILL CATEGORY FILTER
     ========================================================= */
  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      skillRows.forEach((row) => {
        const match = filter === 'all' || row.dataset.category === filter;
        row.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* =========================================================
     9. SCROLL REVEAL OBSERVER & SPOTLIGHT HOVER
     ========================================================= */
  const revealSections = document.querySelectorAll('.reveal-section');
  const revealItems = document.querySelectorAll('.reveal-item');

  document.querySelectorAll('.cert-grid, .achievements-strip, .edu-stack, .project-zigzag').forEach((group) => {
    group.querySelectorAll('.reveal-item').forEach((item, idx) => {
      item.style.setProperty('--stagger', `${Math.min(idx * 70, 350)}ms`);
    });
  });

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -35px 0px' });

    revealSections.forEach((sec) => observer.observe(sec));
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealSections.forEach((sec) => sec.classList.add('visible'));
    revealItems.forEach((item) => item.classList.add('visible'));
  }

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });
})();
