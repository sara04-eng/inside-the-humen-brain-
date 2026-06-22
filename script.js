/* ===========================================================
   Inside The Human Brain — script.js
=========================================================== */
 
document.addEventListener('DOMContentLoaded', () => {
 
  const root = document.documentElement;
 
  /*Scroll progress*/
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    root.style.setProperty('--progress', progress + '%');
  }
 
  /* Parallax */
  const neuronFields = Array.from(document.querySelectorAll('.neuron-field'));
  const glows = Array.from(document.querySelectorAll('.region-glow'));
 
  function updateParallax() {
    neuronFields.forEach((el, i) => {
      const rect = el.parentElement.getBoundingClientRect();
      const speed = 0.04 + (i % 3) * 0.02;
      el.style.transform = `translateY(${rect.top * speed}px)`;
    });
    glows.forEach((el) => {
      const rect = el.parentElement.getBoundingClientRect();
      const offset = rect.top * 0.08;
      el.style.transform = `translateY(${offset}px) scale(1.05)`;
    });
  }
 
  let ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateScrollProgress();
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
 
  /* Dark mode toggle
   */
  const modeToggle = document.getElementById('modeToggle');
  const modeIcon = modeToggle.querySelector('.mode-toggle__icon');
  modeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    modeIcon.textContent = isDark ? '🌑' : '☀️';
  });
 
  /*  Custom cursor (synapse spark)
  */
  const cursor = document.getElementById('customCursor');
  let mouseX = 0, mouseY = 0;
 
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.opacity = 1;
  });
  document.addEventListener('mouseleave', () => { cursor.style.opacity = 0; });
 
  function animateCursor() {
    cursor.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
 
  // Cursor color shifts to match the active region
  const regionColors = {
    entry: '#3ddbc4',
    memories: '#8a6fd8',
    dreams: '#5b7fd6',
    fears: '#b5384a',
    happiness: '#f2c14e',
    creativity: '#ff5ec4',
    final: '#3ddbc4',
  };
 
  /* Start Journey button  */
  document.getElementById('startBtn').addEventListener('click', () => {
    document.getElementById('memories').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('restartBtn').addEventListener('click', () => {
    document.getElementById('entry').scrollIntoView({ behavior: 'smooth' });
  });
 
  /*  Reveal scene content  */
  const allScenes = document.querySelectorAll('.scene');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const content = entry.target.querySelector('.scene__content');
      if (entry.isIntersecting) {
        if (content) content.classList.add('in-view');
        const id = entry.target.id;
        const color = regionColors[id] || '#3ddbc4';
        cursor.style.background = `radial-gradient(circle, #fff 0%, ${color} 45%, transparent 75%)`;
        cursor.style.boxShadow = `0 0 14px 4px ${color}88`;
      }
    });
  }, { threshold: 0.4 });
  allScenes.forEach(el => revealObserver.observe(el));
 
  /*  Build neuron field  */
  function buildNeuronField(svg, color, nodeCount) {
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', '0 0 1000 700');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
 
    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * 1000,
        y: Math.random() * 700,
        r: 1.5 + Math.random() * 2.5,
      });
    }
 
    // connect each node to its 2 nearest neighbors
    nodes.forEach((n, i) => {
      const distances = nodes
        .map((other, j) => ({ j, d: Math.hypot(n.x - other.x, n.y - other.y) }))
        .filter(o => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
 
      distances.forEach(({ j }) => {
        if (j > i) {
          const other = nodes[j];
          const line = document.createElementNS(ns, 'line');
          line.setAttribute('x1', n.x);
          line.setAttribute('y1', n.y);
          line.setAttribute('x2', other.x);
          line.setAttribute('y2', other.y);
          line.setAttribute('stroke', color);
          line.setAttribute('stroke-width', '0.6');
          line.setAttribute('opacity', '0.18');
          svg.appendChild(line);
        }
      });
    });
 
    nodes.forEach((n) => {
      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', n.x);
      circle.setAttribute('cy', n.y);
      circle.setAttribute('r', n.r);
      circle.setAttribute('fill', color);
      circle.setAttribute('opacity', '0.55');
      circle.style.animation = `nodePulse ${3 + Math.random() * 3}s ease-in-out infinite`;
      circle.style.animationDelay = (Math.random() * 3) + 's';
      circle.style.transformOrigin = `${n.x}px ${n.y}px`;
      svg.appendChild(circle);
    });
  }
 
  // inject the keyframes once
  const styleTag = document.createElement('style');
  styleTag.textContent = `
    @keyframes nodePulse {
      0%, 100% { opacity: 0.35; transform: scale(1); }
      50% { opacity: 0.9; transform: scale(1.8); }
    }
  `;
  document.head.appendChild(styleTag);
 
  buildNeuronField(document.getElementById('entryNeurons'), '#3ddbc4', 36);
  buildNeuronField(document.getElementById('memoriesNeurons'), '#8a6fd8', 40);
  buildNeuronField(document.getElementById('dreamsNeurons'), '#5b7fd6', 40);
  buildNeuronField(document.getElementById('fearsNeurons'), '#b5384a', 34);
  buildNeuronField(document.getElementById('happinessNeurons'), '#f2c14e', 44);
  buildNeuronField(document.getElementById('creativityNeurons'), '#ff5ec4', 42);
  buildNeuronField(document.getElementById('finalNeurons'), '#3ddbc4', 30);
 
  /*  Memories */
  const fragmentContainer = document.getElementById('memoryFragments');
  function spawnFragment() {
    if (!fragmentContainer) return;
    const frag = document.createElement('div');
    frag.className = 'fragment';
    const size = 14 + Math.random() * 50;
    frag.style.width = size + 'px';
    frag.style.height = size + 'px';
    frag.style.left = Math.random() * 100 + '%';
    const duration = 9 + Math.random() * 8;
    frag.style.animationDuration = duration + 's';
    fragmentContainer.appendChild(frag);
    setTimeout(() => frag.remove(), duration * 1000);
  }
  let fragmentInterval = null;
 
  /*  Dreams */
  const dreamContainer = document.getElementById('dreamShapes');
  function buildDreamShapes() {
    if (!dreamContainer || dreamContainer.children.length) return;
    for (let i = 0; i < 7; i++) {
      const shape = document.createElement('div');
      shape.className = 'dream-shape';
      const size = 40 + Math.random() * 90;
      shape.style.width = size + 'px';
      shape.style.height = size + 'px';
      shape.style.top = Math.random() * 80 + '%';
      shape.style.left = Math.random() * 90 + '%';
      shape.style.animationDuration = (8 + Math.random() * 6) + 's, ' + (6 + Math.random() * 5) + 's';
      shape.style.animationDelay = (Math.random() * 4) + 's';
      dreamContainer.appendChild(shape);
    }
  }
 
  /*  Happiness */
  const happyContainer = document.getElementById('happyParticles');
  function spawnHappyParticle() {
    if (!happyContainer) return;
    const p = document.createElement('div');
    p.className = 'happy-particle';
    const size = 4 + Math.random() * 10;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    const duration = 5 + Math.random() * 5;
    p.style.animationDuration = duration + 's';
    happyContainer.appendChild(p);
    setTimeout(() => p.remove(), duration * 1000);
  }
  let happyInterval = null;
 
  /*  Creativity */
  function buildCreativeStrokes() {
    const svg = document.getElementById('creativeStrokes');
    if (!svg || svg.children.length) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', '0 0 1000 700');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
 
    const paths = [
      { d: 'M50,500 C200,200 400,650 600,300 C750,80 900,400 950,150', color: 'var(--creativity-a)' },
      { d: 'M80,150 C250,400 350,80 550,350 C700,560 850,200 970,450', color: 'var(--creativity-b)' },
      { d: 'M0,350 C180,500 320,150 500,400 C680,650 820,250 1000,350', color: 'var(--creativity-a)' },
    ];
 
    paths.forEach((p, i) => {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', p.d);
      path.setAttribute('stroke', p.color);
      path.style.animationDelay = (i * 1.4) + 's';
      svg.appendChild(path);
    });
  }
 
  /*  Fears:  */
  const fearCanvas = document.getElementById('fearCracks');
  const fearsSection = document.getElementById('fears');
  const fearsText = document.getElementById('fearsText');
  let fearCtx = null;
  let cracks = [];
  let fearActive = false;
  let lastMouse = { x: 0, y: 0 };
 
  function resizeFearCanvas() {
    if (!fearCanvas) return;
    fearCanvas.width = fearsSection.offsetWidth;
    fearCanvas.height = fearsSection.offsetHeight;
  }
  window.addEventListener('resize', resizeFearCanvas);
 
  function spawnCrack(x, y) {
    const branches = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < branches; i++) {
      const angle = Math.random() * Math.PI * 2;
      const length = 40 + Math.random() * 90;
      cracks.push({
        x1: x, y1: y,
        x2: x + Math.cos(angle) * length,
        y2: y + Math.sin(angle) * length,
        life: 1,
      });
    }
    if (cracks.length > 220) cracks.splice(0, cracks.length - 220);
  }
 
  function drawCracks() {
    if (!fearCtx) return;
    fearCtx.clearRect(0, 0, fearCanvas.width, fearCanvas.height);
    cracks.forEach(c => {
      fearCtx.strokeStyle = `rgba(240, 138, 154, ${c.life * 0.7})`;
      fearCtx.lineWidth = 1;
      fearCtx.beginPath();
      fearCtx.moveTo(c.x1, c.y1);
      fearCtx.lineTo(c.x2, c.y2);
      fearCtx.stroke();
      c.life -= 0.004;
    });
    cracks = cracks.filter(c => c.life > 0);
    if (fearActive) requestAnimationFrame(drawCracks);
  }
 
  let fearTriggered = false;
  fearsSection.addEventListener('mousemove', (e) => {
    const rect = fearsSection.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dist = Math.hypot(x - lastMouse.x, y - lastMouse.y);
    if (dist > 18) {
      spawnCrack(x, y);
      lastMouse = { x, y };
      if (!fearTriggered) {
        fearTriggered = true;
        if (fearsText) fearsText.textContent = "There it is. Every fracture is a thought your mind couldn't finish.";
      }
    }
  });
 
  /*  per-section effects */
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
 
      if (id === 'memories') {
        if (entry.isIntersecting) {
          if (!fragmentInterval) fragmentInterval = setInterval(spawnFragment, 450);
        } else {
          clearInterval(fragmentInterval);
          fragmentInterval = null;
        }
      }
 
      if (id === 'dreams' && entry.isIntersecting) {
        buildDreamShapes();
      }
 
      if (id === 'happiness') {
        if (entry.isIntersecting) {
          if (!happyInterval) happyInterval = setInterval(spawnHappyParticle, 280);
        } else {
          clearInterval(happyInterval);
          happyInterval = null;
        }
      }
 
      if (id === 'creativity' && entry.isIntersecting) {
        buildCreativeStrokes();
      }
 
      if (id === 'fears') {
        fearActive = entry.isIntersecting;
        if (fearActive) {
          resizeFearCanvas();
          fearCtx = fearCanvas.getContext('2d');
          requestAnimationFrame(drawCracks);
        }
      }
    });
  }, { threshold: 0.25 });
 
  ['memories', 'dreams', 'happiness', 'creativity', 'fears'].forEach(id => {
    sectionObserver.observe(document.getElementById(id));
  });
 
  /* -----------------------------------------------------------
    final message
   */
  const typingText = document.getElementById('typingText');
  const typingCursor = document.getElementById('typingCursor');
  const restartBtnEl = document.getElementById('restartBtn');
  const finalSection = document.getElementById('final');
 
  const fullMessage = 'You just walked through your own mind. It was here the whole time.';
  let typed = false;
 
  function typeMessage() {
    if (typed) return;
    typed = true;
    let i = 0;
    const speed = 50;
    function typeChar() {
      if (i <= fullMessage.length) {
        typingText.textContent = fullMessage.slice(0, i);
        i++;
        setTimeout(typeChar, speed);
      } else {
        typingCursor.style.display = 'none';
        restartBtnEl.classList.add('visible');
      }
    }
    typeChar();
  }
 
  const finalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) typeMessage(); });
  }, { threshold: 0.5 });
  finalObserver.observe(finalSection);
 
});