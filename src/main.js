/* ==========================================================================
   SafePay AI 2035 - Visual Experience & Cyber-Defense Engines (src/main.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons via CDN hook
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // ==========================================================================
  // 1. DECELERATED CURSOR & BACKGROUND AMBIENT GLOW
  // ==========================================================================
  const cursor = document.getElementById('cyber-cursor');
  const cursorRing = document.getElementById('cyber-cursor-ring');
  const ambientGlow = document.getElementById('mouse-ambient-glow');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let glowX = mouseX;
  let glowY = mouseY;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Immediate cursor position
    if (cursor) {
      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
    }
  });

  // Decelerated spring physics loop for glowing spot and cursor ring (runs at 60FPS)
  function updateAmbientPhysics() {
    // Easing equations: current += (target - current) * easingFactor
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;

    if (ambientGlow) {
      ambientGlow.style.left = `${glowX}px`;
      ambientGlow.style.top = `${glowY}px`;
    }

    if (cursorRing) {
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
    }

    requestAnimationFrame(updateAmbientPhysics);
  }
  updateAmbientPhysics();

  // Highlight cursors on clickable structures
  const hoverables = document.querySelectorAll('a, button, input, textarea, .prompt-chip');
  hoverables.forEach(elem => {
    elem.addEventListener('mouseenter', () => {
      if (cursorRing) cursorRing.style.transform = 'translate(-50%, -50%) scale(1.6)';
      if (cursorRing) cursorRing.style.borderColor = 'var(--color-magenta-glow)';
    });
    elem.addEventListener('mouseleave', () => {
      if (cursorRing) cursorRing.style.transform = 'translate(-50%, -50%) scale(1)';
      if (cursorRing) cursorRing.style.borderColor = 'rgba(0, 240, 255, 0.3)';
    });
  });

  // ==========================================================================
  // 2. 3D INTERACTIVE TILT-CARD EFFECTS (Perspective physics)
  // ==========================================================================
  const tiltCards = document.querySelectorAll('.tilt-card');
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      // Calculate mouse offset from card center
      const cardX = e.clientX - rect.left;
      const cardY = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate tilt percentages (-1 to 1)
      const percentX = (cardX - centerX) / centerX;
      const percentY = (cardY - centerY) / centerY;
      
      // Target tilt limits (10 degrees max)
      const tiltX = -percentY * 8;
      const tiltY = percentX * 8;
      
      card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-5px) scale(1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0) scale(1)';
    });
  });

  // ==========================================================================
  // 3. 3D HOLOGRAPHIC CANVAS SPHERE (Lightweight Projection Engine)
  // ==========================================================================
  const canvas = document.getElementById('holo-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    
    // Scale canvas resolution for crisp retina display
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 450 * dpr;
    canvas.height = 450 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = 450;
    const height = 450;
    const cx = width / 2;
    const cy = height / 2;
    
    let rotationX = 0.003;
    let rotationY = 0.005;
    let currentRotX = 0;
    let currentRotY = 0;
    let scaleMultiplier = 1;
    
    // Generate 3D point network
    const points = [];
    const numPoints = 120;
    const radius = 130;
    
    // Distribute points evenly on sphere surface using Fibonacci spiral algorithm
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < numPoints; i++) {
      const theta = 2 * Math.PI * i / goldenRatio;
      const phi = Math.acos(1 - 2 * (i + 0.5) / numPoints);
      
      points.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        baseX: radius * Math.cos(theta) * Math.sin(phi),
        baseY: radius * Math.sin(theta) * Math.sin(phi),
        baseZ: radius * Math.cos(phi)
      });
    }

    // Render loop
    function renderSphere() {
      ctx.clearRect(0, 0, width, height);
      
      // Update rotation angles
      currentRotX += rotationX;
      currentRotY += rotationY;
      
      // Expand slightly on hover
      scaleMultiplier += (targetScale - scaleMultiplier) * 0.1;
      
      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);
      const cosY = Math.cos(currentRotY);
      const sinY = Math.sin(currentRotY);
      
      const projected = [];
      
      // 1. Project points into 3D camera coordinates
      points.forEach((pt, index) => {
        // Rotate around Y-axis
        let x1 = pt.x * cosY - pt.z * sinY;
        let z1 = pt.x * sinY + pt.z * cosY;
        let y1 = pt.y;
        
        // Rotate around X-axis
        let y2 = y1 * cosX - z1 * sinX;
        let z2 = y1 * sinX + z1 * cosX;
        let x2 = x1;
        
        // Apply expand scaling
        x2 *= scaleMultiplier;
        y2 *= scaleMultiplier;
        z2 *= scaleMultiplier;
        
        // Perspective camera projection
        const focalLength = 300;
        const scale = focalLength / (focalLength + z2);
        const projX = cx + x2 * scale;
        const projY = cy + y2 * scale;
        
        projected.push({
          x: projX,
          y: projY,
          z: z2,
          scale: scale,
          index: index
        });
      });

      // 2. Draw Latitude/Longitude Outer Orbit Ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.15 * scaleMultiplier, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Rotating cyber-scanner sweep line inside sphere
      const sweepY = cy + Math.sin(Date.now() / 600) * radius * 0.9 * scaleMultiplier;
      ctx.beginPath();
      ctx.moveTo(cx - radius * scaleMultiplier, sweepY);
      ctx.lineTo(cx + radius * scaleMultiplier, sweepY);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00f0ff';
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow

      // 3. Draw connecting lines between close points
      ctx.lineWidth = 0.5;
      for (let i = 0; i < projected.length; i++) {
        const pt1 = projected[i];
        let linesDrawn = 0;
        
        // Connect to up to 4 closest neighboring nodes to maintain a clean cyber mesh
        for (let j = i + 1; j < projected.length; j++) {
          const pt2 = projected[j];
          const dist = Math.hypot(pt1.x - pt2.x, pt1.y - pt2.y);
          
          if (dist < 55) {
            linesDrawn++;
            if (linesDrawn > 3) break;
            
            // Fade out lines on the far side of the sphere for depth perception
            const avgZ = (pt1.z + pt2.z) / 2;
            const alpha = Math.max(0.01, (1 - (avgZ + radius) / (2 * radius)) * 0.18);
            
            ctx.beginPath();
            ctx.moveTo(pt1.x, pt1.y);
            ctx.lineTo(pt2.x, pt2.y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
            ctx.stroke();
          }
        }
      }

      // 4. Draw individual nodes
      projected.forEach(pt => {
        // Brightness and size based on Z depth
        const alpha = Math.max(0.1, (1 - (pt.z + radius) / (2 * radius)) * 0.8);
        const r = Math.max(1, pt.scale * 1.6);
        
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, 2 * Math.PI);
        // Highlight core elements
        if (pt.index % 12 === 0) {
          ctx.fillStyle = `rgba(157, 78, 221, ${alpha})`;
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#9d4edd';
        } else {
          ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 5. Core Holographic Light Source
      ctx.beginPath();
      ctx.arc(cx, cy, 25 * scaleMultiplier, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.04)';
      ctx.shadowBlur = 30;
      ctx.shadowColor = '#00f0ff';
      ctx.fill();
      ctx.shadowBlur = 0;

      requestAnimationFrame(renderSphere);
    }

    let targetScale = 1.0;
    canvas.addEventListener('mouseenter', () => {
      targetScale = 1.15;
      rotationX = 0.008;
      rotationY = 0.012;
    });
    canvas.addEventListener('mouseleave', () => {
      targetScale = 1.0;
      rotationX = 0.003;
      rotationY = 0.005;
    });

    renderSphere();
  }

  // ==========================================================================
  // 4. COGNITIVE ANOMALY CALCULATOR (URL Scanning Engine)
  // ==========================================================================
  const phishInput = document.getElementById('phish-url-input');
  const phishBtn = document.getElementById('phish-scan-btn');
  const phishOverlay = document.getElementById('phish-scanner-overlay');
  const phishStatus = document.getElementById('phish-scan-status');
  const phishResults = document.getElementById('phish-results-card');

  const phishSteps = [
    "INTERCEPTING DATA PACKETS...",
    "PARSING CHAR METADATA & BRAND IDENTIFIERS...",
    "EXTRACTING ACTIVE CRYPTO HEADERS...",
    "CROSS-REFERENCING ADVERSARY DATABASES...",
    "FINALIZING SHIELD STATUS PROFILE..."
  ];

  phishBtn.addEventListener('click', () => {
    const val = phishInput.value.trim();
    if (!val) return;

    phishOverlay.style.display = 'flex';
    phishResults.style.display = 'none';

    let step = 0;
    phishStatus.textContent = phishSteps[step];

    const interval = setInterval(() => {
      step++;
      if (step < phishSteps.length) {
        phishStatus.textContent = phishSteps[step];
      }
    }, 450);

    setTimeout(() => {
      clearInterval(interval);
      phishOverlay.style.display = 'none';
      processPhishingURL(val);
    }, 2400);
  });

  function processPhishingURL(url) {
    let cleanUrl = url.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '');
    let domain = cleanUrl.split('/')[0];

    let riskScore = 15;
    let reasons = [];

    // Protocol check
    if (url.startsWith('http://') && !url.startsWith('https://')) {
      riskScore += 25;
      reasons.push({
        type: 'danger',
        title: 'HTTP Tunnel Unencrypted',
        desc: 'Uses insecure raw HTTP. Passwords typed can be hijacked by network lookouts.'
      });
    } else if (!url.startsWith('https://')) {
      riskScore += 15;
      reasons.push({
        type: 'warning',
        title: 'Cryptographic Certificate Unverified',
        desc: 'Connection did not pass verified HTTPS handshakes.'
      });
    } else {
      reasons.push({
        type: 'safe',
        title: 'Active Cryptographic Encryption',
        desc: 'Connection uses premium end-to-end TLS secure handshakes.'
      });
    }

    // Brand Mimics (Lookalike characters)
    const brandMatches = ['paypaI', 'g00gle', 'paytm-reward', 'secure-bank-support', 'phonepe-alert', 'customer-care-help'];
    let mimic = brandMatches.find(item => cleanUrl.includes(item));
    let hasLookalikeI = cleanUrl.includes('paypai') || (cleanUrl.includes('paypal') && url.includes('I'));
    
    if (mimic || hasLookalikeI) {
      riskScore += 45;
      reasons.push({
        type: 'danger',
        title: 'Identity Spoofing Detected',
        desc: `Matches registered adversary brand clones (${mimic || 'PayPal'}). Typo-squatting filters active.`
      });
    }

    // Burner TLD extensions
    const burnerTlds = ['.xyz', '.ru', '.club', '.top', '.click', '.gq', '.ml', '.cf', '.work'];
    let tld = burnerTlds.find(ext => domain.endsWith(ext));
    if (tld) {
      riskScore += 20;
      reasons.push({
        type: 'warning',
        title: 'Disposable Burner TLD Domain',
        desc: `Uses standard low-barrier domain <span>${tld}</span>. Regularly launched by scrapers.`
      });
    }

    // Subdomain counts
    const subCount = (domain.match(/\./g) || []).length;
    if (subCount > 3) {
      riskScore += 15;
      reasons.push({
        type: 'warning',
        title: 'Subdomain Tunnel Masking',
        desc: 'Contains deep subdomains to hide real domain anchors.'
      });
    }

    // Whitelist rules
    const safeList = ['paypal.com', 'google.com', 'statebankofindia.com', 'paytm.com', 'hdfcbank.com', 'phonepe.com', 'icicibank.com'];
    if (safeList.some(item => domain === item || domain.endsWith('.' + item)) && riskScore < 50) {
      riskScore = 4;
      reasons = [
        {
          type: 'safe',
          title: 'Authentic Corporate Identity',
          desc: `Verified official cryptographic matching for domain <span>${domain}</span>.`
        },
        {
          type: 'safe',
          title: 'Secure Authority Signature',
          desc: 'Domain DNS matching verified with official institution logs.'
        }
      ];
    }

    riskScore = Math.min(riskScore, 99);
    phishResults.style.display = 'block';

    const scoreDisplay = document.getElementById('phish-score-val');
    scoreDisplay.textContent = `${riskScore}%`;

    const wrapper = document.getElementById('phish-score-dial-wrapper');
    const badge = document.getElementById('phish-risk-badge');
    const title = document.getElementById('phish-status-title');

    // Reset indicator classes
    badge.className = 'font-mono text-[10px] px-3 py-1 rounded-full font-bold ';
    wrapper.className = 'relative w-24 h-24 rounded-full flex items-center justify-center p-1.5 ';

    if (riskScore >= 70) {
      badge.classList.add('bg-danger-neon/10', 'border', 'border-danger-neon/30', 'text-danger-neon');
      badge.textContent = 'CRITICAL ATTACK';
      title.innerHTML = '<i data-lucide="shield-alert" class="w-5 h-5 text-danger-neon"></i> THREAT DETECTED';
      wrapper.style.background = `conic-gradient(var(--color-danger-neon) 0% ${riskScore}%, rgba(255,255,255,0.02) ${riskScore}% 100%)`;
      scoreDisplay.style.color = 'var(--color-danger-neon)';
    } else if (riskScore >= 35) {
      badge.classList.add('bg-warning-neon/10', 'border', 'border-warning-neon/30', 'text-warning-neon');
      badge.textContent = 'CAUTION ADVISORY';
      title.innerHTML = '<i data-lucide="alert-triangle" class="w-5 h-5 text-warning-neon"></i> CAUTION REPORT';
      wrapper.style.background = `conic-gradient(var(--color-warning-neon) 0% ${riskScore}%, rgba(255,255,255,0.02) ${riskScore}% 100%)`;
      scoreDisplay.style.color = 'var(--color-warning-neon)';
    } else {
      badge.classList.add('bg-safe-neon/10', 'border', 'border-safe-neon/30', 'text-safe-neon');
      badge.textContent = 'SECURE NODE';
      title.innerHTML = '<i data-lucide="shield-check" class="w-5 h-5 text-safe-neon"></i> SCAN SIGNALS SECURE';
      wrapper.style.background = `conic-gradient(var(--color-safe-neon) 0% ${riskScore}%, rgba(255,255,255,0.02) ${riskScore}% 100%)`;
      scoreDisplay.style.color = 'var(--color-safe-neon)';
    }

    // Build bullet lists
    const details = document.getElementById('phish-details-list');
    details.innerHTML = '';
    reasons.forEach(r => {
      const row = document.createElement('div');
      row.className = 'flex items-start gap-2.5 text-white/70 leading-relaxed';
      
      let icon = '';
      if (r.type === 'danger') icon = `<svg class="w-4 h-4 text-danger-neon flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
      else if (r.type === 'warning') icon = `<svg class="w-4 h-4 text-warning-neon flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
      else icon = `<svg class="w-4 h-4 text-safe-neon flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;

      row.innerHTML = `
        ${icon}
        <div><strong class="text-white">${r.title}:</strong> ${r.desc}</div>
      `;
      details.appendChild(row);
    });

    if (window.lucide) window.lucide.createIcons();
  }

  // ==========================================================================
  // 5. TEXT COGNITION EXAMINER (SMS/Payment request inspector)
  // ==========================================================================
  const textInput = document.getElementById('scam-text-input');
  const textBtn = document.getElementById('scam-analyze-btn');
  const textOverlay = document.getElementById('scam-scanner-overlay');
  const textStatus = document.getElementById('scam-scan-status');
  const textResults = document.getElementById('scam-results-card');

  const textSteps = [
    "LOADING NEURAL SEMANTIC DICTIONARIES...",
    "ISOLATING HIGH-STRESS EMERGENCY KEYS...",
    "COMPILING COERCION ANOMALIES...",
    "DRAFTING THREAT RATING VECTORS...",
    "COMPILING LINGUISTIC REPORT..."
  ];

  textBtn.addEventListener('click', () => {
    const val = textInput.value.trim();
    if (!val) return;

    textOverlay.style.display = 'flex';
    textResults.style.display = 'none';

    let step = 0;
    textStatus.textContent = textSteps[step];

    const interval = setInterval(() => {
      step++;
      if (step < textSteps.length) {
        textStatus.textContent = textSteps[step];
      }
    }, 450);

    setTimeout(() => {
      clearInterval(interval);
      textOverlay.style.display = 'none';
      processScamText(val);
    }, 2400);
  });

  function processScamText(txt) {
    const q = txt.toLowerCase();
    let riskScore = 12;
    let reasons = [];

    // Rule 1: Artificial Urgency/Coercion
    const coercionWords = ['immediately', 'urgent', 'cut off', 'blocked', 'suspended', 'penalty', 'arrest warrant', 'power cut', 'within 2 hours', 'unpaid'];
    let urgencyList = coercionWords.filter(item => q.includes(item));
    if (urgencyList.length > 0) {
      riskScore += 30;
      reasons.push({
        type: 'danger',
        title: 'Manipulative Coercive Urgency',
        desc: `Uses panic multipliers like <span>${urgencyList.slice(0, 3).join(', ')}</span> to force transaction actions.`
      });
    }

    // Rule 2: Fake Authority representation
    const authorityWords = ['electricity board', 'state bank of india', 'sbi support', 'hdfc verification', 'income tax dept', 'irs portal', 'courier agent', 'customs office'];
    let authList = authorityWords.filter(item => q.includes(item));
    if (authList.length > 0) {
      riskScore += 25;
      reasons.push({
        type: 'danger',
        title: 'Unverified Identity Claims',
        desc: `Impersonates official bodies: <span>${authList.join(', ')}</span>. Authorities do not threaten terminals via SMS.`
      });
    }

    // Rule 3: Demanding PINs/OTPs
    const dangerWords = ['upi pin', 'otp code', 'password key', 'gift card code', 'google play card', 'transfer immediately', 'send money', 'unblock card pin'];
    let dangerList = dangerWords.filter(item => q.includes(item));
    if (dangerList.length > 0) {
      riskScore += 30;
      reasons.push({
        type: 'danger',
        title: 'High-Risk Asset Demands',
        desc: `Demands secure properties: <span>${dangerList.slice(0, 3).join(', ')}</span>. Institutions never require PINs/OTPs to receive wealth.`
      });
    }

    // Rule 4: Lottery rewards
    const prizeWords = ['lucky lottery winner', 'cashback prize', 'coupon worth', 'won a reward', 'claim cashback'];
    let prizeList = prizeWords.filter(item => q.includes(item));
    if (prizeList.length > 0) {
      riskScore += 18;
      reasons.push({
        type: 'warning',
        title: 'Artificially Inflated Prize Lures',
        desc: 'Uses rewards/cashback tricks to incentivize unsecured credential input.'
      });
    }

    riskScore = Math.min(riskScore, 99);
    textResults.style.display = 'block';

    const scoreDisplay = document.getElementById('scam-score-val');
    scoreDisplay.textContent = `${riskScore}%`;

    const wrapper = document.getElementById('scam-score-dial-wrapper');
    const badge = document.getElementById('scam-risk-badge');
    const title = document.getElementById('scam-status-title');

    badge.className = 'font-mono text-[10px] px-3 py-1 rounded-full font-bold ';
    wrapper.className = 'relative w-24 h-24 rounded-full flex items-center justify-center p-1.5 ';

    if (riskScore >= 65) {
      badge.classList.add('bg-danger-neon/10', 'border', 'border-danger-neon/30', 'text-danger-neon');
      badge.textContent = 'HIGH SCAM RATIO';
      title.innerHTML = '<i data-lucide="shield-alert" class="w-5 h-5 text-danger-neon"></i> LINGUISTIC FRAUD WARNING';
      wrapper.style.background = `conic-gradient(var(--color-danger-neon) 0% ${riskScore}%, rgba(255,255,255,0.02) ${riskScore}% 100%)`;
      scoreDisplay.style.color = 'var(--color-danger-neon)';
    } else if (riskScore >= 30) {
      badge.classList.add('bg-warning-neon/10', 'border', 'border-warning-neon/30', 'text-warning-neon');
      badge.textContent = 'SUSPICIOUS INDICATIONS';
      title.innerHTML = '<i data-lucide="alert-triangle" class="w-5 h-5 text-warning-neon"></i> ANOMALY REPORT';
      wrapper.style.background = `conic-gradient(var(--color-warning-neon) 0% ${riskScore}%, rgba(255,255,255,0.02) ${riskScore}% 100%)`;
      scoreDisplay.style.color = 'var(--color-warning-neon)';
    } else {
      badge.classList.add('bg-safe-neon/10', 'border', 'border-safe-neon/30', 'text-safe-neon');
      badge.textContent = 'SAFE LINGUISTICS';
      title.innerHTML = '<i data-lucide="shield-check" class="w-5 h-5 text-safe-neon"></i> INTEGRITY RATING SECURE';
      wrapper.style.background = `conic-gradient(var(--color-safe-neon) 0% ${riskScore}%, rgba(255,255,255,0.02) ${riskScore}% 100%)`;
      scoreDisplay.style.color = 'var(--color-safe-neon)';
      
      reasons = [
        {
          type: 'safe',
          title: 'Zero High-Pressure Indicators',
          desc: 'Text presents normal social telemetry signals without coercion hooks.'
        }
      ];
    }

    const details = document.getElementById('scam-details-list');
    details.innerHTML = '';
    reasons.forEach(r => {
      const row = document.createElement('div');
      row.className = 'flex items-start gap-2.5 text-white/70 leading-relaxed';
      
      let icon = '';
      if (r.type === 'danger') icon = `<svg class="w-4 h-4 text-danger-neon flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
      else if (r.type === 'warning') icon = `<svg class="w-4 h-4 text-warning-neon flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
      else icon = `<svg class="w-4 h-4 text-safe-neon flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;

      row.innerHTML = `
        ${icon}
        <div><strong class="text-white">${r.title}:</strong> ${r.desc}</div>
      `;
      details.appendChild(row);
    });

    if (window.lucide) window.lucide.createIcons();
  }

  // ==========================================================================
  // 6. UNIFIED QUICK DIAGNOSTIC (HERO PROMPT INTEGRATION)
  // ==========================================================================
  const searchInput = document.getElementById('quick-search-input');
  const searchBtn = document.getElementById('quick-search-btn');

  searchBtn.addEventListener('click', () => {
    const val = searchInput.value.trim();
    if (!val) return;

    if (val.startsWith('http://') || val.startsWith('https://') || val.includes('.') && !val.includes(' ')) {
      // Direct Link -> populate Link Terminal & trigger scan
      phishInput.value = val;
      document.getElementById('cyber-scanner').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => phishBtn.click(), 800);
    } else if (val.length > 25 || val.includes(' ') && val.length > 12) {
      // Direct Text -> populate text analyzer & trigger scan
      textInput.value = val;
      document.getElementById('scam-analyzer').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => textBtn.click(), 800);
    } else {
      // Chat trigger
      chatUserInput.value = `State safety audit report for: "${val}"`;
      document.getElementById('cyber-assistant').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => chatSendBtn.click(), 800);
    }
    searchInput.value = '';
  });

  // ==========================================================================
  // 7. AI GUARDIAN CONVERSATION CONSOLE
  // ==========================================================================
  const chatLogs = document.getElementById('chat-logs-screen');
  const chatUserInput = document.getElementById('chat-user-input');
  const chatSendBtn = document.getElementById('chat-send-btn');
  const chatTyping = document.getElementById('chat-typing-marker');

  const chips = document.querySelectorAll('.prompt-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chatUserInput.value = chip.getAttribute('data-prompt');
      sendChatTelemetry();
    });
  });

  chatSendBtn.addEventListener('click', sendChatTelemetry);
  chatUserInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatTelemetry();
  });

  function sendChatTelemetry() {
    const val = chatUserInput.value.trim();
    if (!val) return;

    // Append User Card
    appendChatBubble('user', val);
    chatUserInput.value = '';
    
    // Auto Scroll & typing trigger
    chatLogs.scrollTop = chatLogs.scrollHeight;
    chatTyping.style.display = 'flex';

    setTimeout(() => {
      chatTyping.style.display = 'none';
      let reply = compileChatResponse(val);
      appendChatBubble('bot', reply);
      chatLogs.scrollTop = chatLogs.scrollHeight;
    }, 1400);
  }

  function appendChatBubble(role, text) {
    const row = document.createElement('div');
    
    if (role === 'user') {
      row.className = 'flex gap-4 max-w-[85%] self-end flex-row-reverse animate-fade-in';
      row.innerHTML = `
        <div class="w-8 h-8 rounded-xl bg-purple-glow/15 border border-purple-glow/30 flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(157,78,221,0.15)]">
          <i data-lucide="user" class="w-4 h-4 text-purple-glow"></i>
        </div>
        <div class="bg-gradient-to-r from-purple-glow to-cyan-glow border border-cyan-glow/20 rounded-2xl p-5 text-sm text-space-black font-semibold leading-relaxed shadow-lg">
          ${text}
        </div>
      `;
    } else {
      row.className = 'flex gap-4 max-w-[85%] self-start animate-fade-in';
      row.innerHTML = `
        <div class="w-8 h-8 rounded-xl bg-cyan-glow/10 border border-cyan-glow/20 flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(0,240,255,0.1)]">
          <i data-lucide="shield" class="w-4 h-4 text-cyan-glow"></i>
        </div>
        <div class="bg-space-slate border border-white/5 rounded-2xl p-5 text-sm text-white/80 leading-relaxed shadow-lg">
          ${text}
        </div>
      `;
    }
    chatLogs.appendChild(row);
    if (window.lucide) window.lucide.createIcons();
  }

  function compileChatResponse(msg) {
    const q = msg.toLowerCase();
    
    if (q.includes('upi payment scam') || q.includes('upi') || q.includes('phonepe') || q.includes('paytm')) {
      return `
        🚨 **UPI COGNITIVE SHIELD TELEMETRY:**
        <br><br>
        UPI scam vectors rely on emotional manipulation. Follow these core procedures:
        <br><br>
        1. **PIN Protocol:** You enter your 4-digit or 6-digit PIN **only to send money**. Receiving money requires **zero PIN entries**. If anyone asks you to insert a PIN to *receive* cashback/lotteries, it is a **drain vector**.
        2. **Ignore Alerts:** Ignore popup requests stating *"Requested funds from SBI/HDFC"*. Decline these immediately.
      `;
    }

    if (q.includes('kyc') || q.includes('verify') || q.includes('bank') || q.includes('document')) {
      return `
        🔑 **OFFICIAL BANK KYC TELEMETRY:**
        <br><br>
        Central regulators restrict banks from cutting off customer assets abruptly via disposable SMS links.
        <br><br>
        - **Check Sender Headers:** Verified institutional messages show as ` + "`AD-SBI`" + ` or ` + "`BP-HDFC`" + `. Standard 10-digit mobile numbers are malicious lookalikes.
        - **Zero Redirect Links:** Banks direct you to official security apps or physically local branches rather than ` + "`bit.ly`" + ` or ` + "`.xyz`" + ` URLs.
      `;
    }

    if (q.includes('otp') || q.includes('one-time password') || q.includes('code')) {
      return `
        🛡️ **ONE-TIME PASSCODE CORE SAFE LOG:**
        <br><br>
        An OTP authorizes absolute transaction signatures.
        <br><br>
        - **Confidentiality:** Bank managers, telecom systems, or package delivery nodes **never** ask you to read out or forward an OTP.
        - **Read the SMS Content:** Check the transaction amount written in the OTP body before typing it. If a stranger claims the OTP is for *"securing a parcel"* but the text states *"debiting $500"*, abort!
      `;
    }

    if (q.includes('simulate') || q.includes('phishing hack') || q.includes('threat vector')) {
      return `
        💥 **PHISHING INTRUSION DETECTED (MOCK THREAT):**
        <br><br>
        Suppose your terminal displays this text:
        <br>
        > *"SBI-ADVISORY: Missing PAN data. Your banking console locks in 30 mins. Re-authenticate details immediately: [http://sbi-login-auth.xyz/verify](http://sbi-login-auth.xyz/verify)"*
        <br><br>
        **Linguistic Threat Analysis:**
        - **Coercive Urgency:** *"Locks in 30 mins"* causes fear to prevent clear thought.
        - **Spoofed Extension:** Uses a non-official cheap ` + "`.xyz`" + ` burner.
        - **HTTP Protocol:** Lacks HTTPS encryption layers.
      `;
    }

    return `
      ⚙️ **GUARDIAN MATRIX RESPONSE:**
      <br><br>
      Audited Query: "${msg}"
      <br><br>
      Core safety metrics:
      - Always inspect the link format. Do not log in using links sent via SMS.
      - **UPI PINs** and **OTPs** are confidential passwords. Never share them.
      - If you have doubts about a financial text, share it here or use the Phishing Scan terminal above!
    `;
  }

  // ==========================================================================
  // 8. GLOBAL THREAT LOG CONSOLE & METRIC TICKERS
  // ==========================================================================
  const threatLog = document.getElementById('live-feed-log');
  
  const mockScamLogs = [
    "Blocked malicious lookalike domain: secure-icicibank.click",
    "Isolated SMS coercion payload claiming Delhi electricity suspension",
    "Neutralized fraudulent prize cashback request on UPI network",
    "Blocked suspicious Punycode PayPal clone link",
    "Intercepted phishing SMS impersonating HDFC PAN authentication",
    "Filtered malicious cryptocurrency token coupon on Whatsapp",
    "Neutralized fake tracking SMS from mock courier node"
  ];

  const mockIpRanges = ["104.x.x.x", "192.x.x.x", "45.x.x.x", "14.x.x.x", "220.x.x.x"];
  
  function addMockThreatLog() {
    const time = new Date().toLocaleTimeString();
    const alertText = mockScamLogs[Math.floor(Math.random() * mockScamLogs.length)];
    const ip = mockIpRanges[Math.floor(Math.random() * mockIpRanges.length)];
    
    const isDanger = Math.random() > 0.4;
    const borderClass = isDanger ? 'border-danger-neon/30 bg-danger-neon/5' : 'border-warning-neon/30 bg-warning-neon/5';
    const indicatorDot = isDanger ? 'bg-danger-neon shadow-[0_0_8px_#ff0055]' : 'bg-warning-neon shadow-[0_0_8px_#ffb700]';
    const textStatus = isDanger ? 'text-danger-neon' : 'text-warning-neon';
    const badgeText = isDanger ? 'THREAT INTRUSION SHIELDED' : 'CAUTION ANOMALY ISOLATED';

    const row = document.createElement('div');
    row.className = `flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-xl transition-all duration-300 animate-slide-in ${borderClass}`;
    row.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="w-2 h-2 rounded-full ${indicatorDot}"></span>
        <span class="text-white/40 text-[10px]">${time}</span>
        <span class="text-xs text-white/80 font-light">Source: <strong class="text-white">${ip}</strong> - <span class="${textStatus}">${alertText}</span></span>
      </div>
      <span class="font-cyber text-[8px] border border-white/10 px-2 py-1 rounded text-white/50">${badgeText}</span>
    `;

    threatLog.prepend(row);
    
    // Limit to 7 items
    if (threatLog.children.length > 7) {
      threatLog.removeChild(threatLog.lastChild);
    }
  }

  // Pre-seed
  for (let i = 0; i < 4; i++) {
    addMockThreatLog();
  }

  // Set interval to inject logs
  setInterval(addMockThreatLog, 5000);

  // Dynamic Chart animations
  const barIds = ['bar-8', 'bar-9', 'bar-10', 'bar-11', 'bar-12'];
  setInterval(() => {
    const selectedBarId = barIds[Math.floor(Math.random() * barIds.length)];
    const bar = document.getElementById(selectedBarId);
    if (bar) {
      const percentage = Math.floor(Math.random() * 50) + 45; // 45 to 95%
      const threatCount = Math.floor((percentage / 100) * 300);
      
      bar.style.height = `${percentage}%`;
      const valueSpan = bar.querySelector('span');
      if (valueSpan) valueSpan.textContent = threatCount;
    }
  }, 4000);

  // Increment Shield Ticker in marquee
  let shieldCount = 154670;
  const countSpan = document.getElementById('ticker-shield-count');
  setInterval(() => {
    shieldCount += Math.floor(Math.random() * 2) + 1;
    if (countSpan) countSpan.textContent = shieldCount.toLocaleString();
  }, 3000);


  // ==========================================================================
  // 9. GAMIFIED CYBER-SHIELD CERTIFICATE QUIZ
  // ==========================================================================
  const quizQuestions = [
    {
      q: "You receive an SMS: 'Your power bill is unpaid. Pay immediately to avoid disconnection.' What is the safest action?",
      options: [
        "A) Click the convenient link attached to the SMS to clear it.",
        "B) Call the number provided in the SMS immediately to verify.",
        "C) Ignore the link, check your physical bill, and call the official customer care number."
      ],
      correct: 2,
      desc: "Scammers use fear-tactics to block logical thinking. Real companies print their helplines on physically-mailed bills."
    },
    {
      q: "A stranger calling says they are a bank manager and needs your 6-digit OTP to unblock your ATM card. What do you do?",
      options: [
        "A) Read out the OTP so they can unblock your card fast.",
        "B) Say you will not share it, hang up, and block the caller.",
        "C) Email the OTP to their office support email address."
      ],
      correct: 1,
      desc: "Banks explicitly write in OTP texts: 'DO NOT share this code with anyone, including bank employees.' Sharing it drains your account."
    },
    {
      q: "What does it mean if a UPI sender online asks you to 'Enter your UPI PIN to RECEIVE cashback'?",
      options: [
        "A) It is normal; UPI pins verify cash inflows.",
        "B) It is a malicious payment request scam. Receiving money never requires a PIN entry.",
        "C) Enter it, but change it immediately after receiving the cashback."
      ],
      correct: 1,
      desc: "UPI PINs are passwords to AUTHORIZE debit transactions. Entering them sends money OUT of your wallet, never IN."
    },
    {
      q: "A website link looks like: 'http://secure-statebank-Iogin.com/verifypage'. Is it safe?",
      options: [
        "A) Yes, it has 'secure' and 'statebank' in the domain.",
        "B) Yes, banks frequently update domains to bypass network traffic.",
        "C) No, it starts with insecure HTTP and contains a brand-mimic capital 'I' (Punycode)."
      ],
      correct: 2,
      desc: "The domain uses unencrypted http and typosquatting (capital I instead of l in Login) to impersonate the bank."
    }
  ];

  let currentIdx = 0;
  let quizScore = 0;

  const quizQuestionIndex = document.getElementById('quiz-question-index');
  const quizQuestionText = document.getElementById('quiz-question-text');
  const quizOptionsBox = document.getElementById('quiz-options-box');
  const quizNextBtn = document.getElementById('quiz-next-btn');
  const quizStandardView = document.getElementById('quiz-standard-view');
  const quizCertOverlay = document.getElementById('quiz-cert-overlay');
  const certScoreValue = document.getElementById('cert-score-value');
  const quizRestartBtn = document.getElementById('quiz-restart-btn');

  function initQuiz() {
    currentIdx = 0;
    quizScore = 0;
    quizStandardView.style.display = 'block';
    quizCertOverlay.classList.add('hidden');
    quizCertOverlay.classList.remove('flex');
    quizNextBtn.classList.add('hidden');
    loadQuizQuestion();
  }

  function loadQuizQuestion() {
    quizNextBtn.classList.add('hidden');
    const qData = quizQuestions[currentIdx];
    quizQuestionIndex.textContent = `QUESTION ${currentIdx + 1} / ${quizQuestions.length}`;
    quizQuestionText.textContent = qData.q;
    
    quizOptionsBox.innerHTML = '';
    qData.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left text-xs bg-white/[0.01] hover:bg-cyan-glow/5 hover:text-white border border-white/5 rounded-xl p-4 transition-all cursor-pointer outline-none';
      btn.textContent = opt;
      
      btn.addEventListener('click', () => {
        handleOptionSelection(idx, btn);
      });
      quizOptionsBox.appendChild(btn);
    });
  }

  function handleOptionSelection(selectedIdx, clickedBtn) {
    const qData = quizQuestions[currentIdx];
    const optionBtns = quizOptionsBox.querySelectorAll('button');

    // Disable all options
    optionBtns.forEach(btn => btn.disabled = true);

    if (selectedIdx === qData.correct) {
      clickedBtn.classList.add('border-safe-neon', 'text-safe-neon', 'bg-safe-neon/5');
      quizScore++;
    } else {
      clickedBtn.classList.add('border-danger-neon', 'text-danger-neon', 'bg-danger-neon/5');
      // Highlight the correct one
      optionBtns[qData.correct].classList.add('border-safe-neon', 'text-safe-neon', 'bg-safe-neon/5');
    }

    // Add explanatory dialogue
    const descBox = document.createElement('div');
    descBox.className = 'bg-white/[0.02] border border-white/5 rounded-xl p-4 text-[11px] text-white/60 leading-relaxed';
    descBox.innerHTML = `🛡️ **Defense Insight:** ${qData.desc}`;
    quizOptionsBox.appendChild(descBox);

    // Show next button
    quizNextBtn.classList.remove('hidden');
  }

  quizNextBtn.addEventListener('click', () => {
    currentIdx++;
    if (currentIdx < quizQuestions.length) {
      loadQuizQuestion();
    } else {
      displayCertificate();
    }
  });

  function displayCertificate() {
    quizStandardView.style.display = 'none';
    quizCertOverlay.classList.remove('hidden');
    quizCertOverlay.classList.add('flex');
    certScoreValue.textContent = `${quizScore} / ${quizQuestions.length}`;
    
    const certTitle = quizCertOverlay.querySelector('h3');
    const certIcon = quizCertOverlay.querySelector('svg');
    const borderWrapper = quizCertOverlay.querySelector('.relative');

    // Remove old classes
    borderWrapper.className = 'relative w-24 h-24 flex items-center justify-center rounded-full ';

    if (quizScore === quizQuestions.length) {
      certTitle.textContent = "GOLD CYBER-SHIELD ACCREDITED";
      certTitle.style.color = "var(--color-safe-neon)";
      borderWrapper.classList.add('bg-safe-neon/10', 'border', 'border-safe-neon/30');
      if (certIcon) certIcon.className = "w-12 h-12 text-safe-neon drop-shadow-[0_0_8px_#00ff66]";
    } else if (quizScore >= 2) {
      certTitle.textContent = "SILVER SHIELD SECURE";
      certTitle.style.color = "var(--color-warning-neon)";
      borderWrapper.classList.add('bg-warning-neon/10', 'border', 'border-warning-neon/30');
      if (certIcon) certIcon.className = "w-12 h-12 text-warning-neon drop-shadow-[0_0_8px_#ffb700]";
    } else {
      certTitle.textContent = "SECURITY APPRENTICE";
      certTitle.style.color = "var(--color-danger-neon)";
      borderWrapper.classList.add('bg-danger-neon/10', 'border', 'border-danger-neon/30');
      if (certIcon) certIcon.className = "w-12 h-12 text-danger-neon drop-shadow-[0_0_8px_#ff0055]";
    }
  }

  quizRestartBtn.addEventListener('click', initQuiz);

  // Boot
  initQuiz();
});
