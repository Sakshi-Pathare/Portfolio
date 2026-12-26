/**
 * SAKSHI PATHARE // PERSONAL PORTFOLIO & PROJECT MAGAZINE
 * Hyper-Realistic 3D Book Page Flip Engine, Web Audio Synthesizer & Contact Form
 */

(() => {
  'use strict';

  // ==========================================
  // 1. LIVE PUNE TIME CLOCK
  // ==========================================
  function initLiveClock() {
    const clockEl = document.getElementById('liveClock');
    if (!clockEl) return;

    function update() {
      try {
        const now = new Date();
        const options = {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        };
        const formatter = new Intl.DateTimeFormat('en-US', options);
        clockEl.textContent = `PUNE, IN • ${formatter.format(now)}`;
      } catch (e) {
        const now = new Date();
        clockEl.textContent = `LOCAL • ${now.toLocaleTimeString()}`;
      }
    }

    update();
    setInterval(update, 1000);
  }

  // ==========================================
  // 2. TOAST NOTIFICATION ENGINE
  // ==========================================
  let toastTimeout = null;

  function showToast(message, icon = '📋') {
    const toast = document.getElementById('toastNotification');
    const toastMsg = document.getElementById('toastMessage');
    const toastIco = document.getElementById('toastIcon');

    if (!toast || !toastMsg) return;

    if (toastIco) toastIco.textContent = icon;
    toastMsg.textContent = message;

    toast.classList.add('show');

    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }

    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  // ==========================================
  // 3. CLIPBOARD COPY UTILITIES
  // ==========================================
  function setupClipboardButtons() {
    const emailStr = 'sakshipathare5252@gmail.com';
    const phoneStr = '+919130062001';

    const copyEmailHeroBtn = document.getElementById('copyEmailHeroBtn');
    if (copyEmailHeroBtn) {
      copyEmailHeroBtn.addEventListener('click', () => {
        copyToClipboard(emailStr, 'Email address copied to clipboard!');
      });
    }

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', () => {
        copyToClipboard(emailStr, 'Email address copied to clipboard!');
      });
    }

    const copyPhoneBtn = document.getElementById('copyPhoneBtn');
    if (copyPhoneBtn) {
      copyPhoneBtn.addEventListener('click', () => {
        copyToClipboard(phoneStr, 'Phone number copied to clipboard!');
      });
    }
  }

  function copyToClipboard(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(successMessage, '✓'))
        .catch(() => fallbackCopy(text, successMessage));
    } else {
      fallbackCopy(text, successMessage);
    }
  }

  function fallbackCopy(text, successMessage) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.left = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();
    try {
      document.execCommand('copy');
      showToast(successMessage, '✓');
    } catch (err) {
      showToast('Could not copy automatically.', '⚠️');
    }
    document.body.removeChild(tempInput);
  }

  // ==========================================
  // 4. REALISTIC WEB AUDIO PAPER TURN SYNTHESIZER
  // ==========================================
  let soundEnabled = true;
  let audioCtx = null;

  function playPageTurnSound() {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const duration = 0.38;
      const bufferSize = Math.floor(audioCtx.sampleRate * duration);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);

      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        const pink = (b0 + b1 + b2 + white * 0.5362) * 0.11;

        const progress = i / bufferSize;
        const env = Math.sin(progress * Math.PI) * Math.pow(1 - progress, 0.4);
        data[i] = pink * env;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, audioCtx.currentTime);
      filter.Q.setValueAtTime(1.4, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(420, audioCtx.currentTime + duration);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, audioCtx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      noise.start();
    } catch (e) {
      // Autoplay policy fallback
    }
  }

  // ==========================================
  // 5. 3D REALISTIC MAGAZINE FLIP ENGINE (4 PROJECTS)
  // ==========================================
  function initMagazineFlipBook() {
    const bookContainer = document.querySelector('.magazine-book');
    const spreads = document.querySelectorAll('.magazine-spread');
    const tabs = document.querySelectorAll('.magazine-tab-btn');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextPageBtn = document.getElementById('nextPageBtn');
    const cornerCurlBtn = document.getElementById('cornerCurlBtn');
    const toggleSoundBtn = document.getElementById('toggleSoundBtn');
    const soundIcon = document.getElementById('soundIcon');
    const soundStatusText = document.getElementById('soundStatusText');
    const indicatorBadge = document.getElementById('pageIndicatorBadge');
    const dotsContainer = document.getElementById('paginationDots');
    const dots = dotsContainer ? dotsContainer.querySelectorAll('span') : [];

    const totalPages = spreads.length;
    if (totalPages === 0 || !bookContainer) return;

    let currentIndex = 0;
    let isFlipping = false;

    // Helper to get left and right panels
    function getLeftPanel(spread) {
      return spread.querySelector('.magazine-page-left');
    }

    function getRightPanel(spread) {
      return spread.querySelector('.magazine-page-right');
    }

    // Toggle Sound Button
    if (toggleSoundBtn) {
      toggleSoundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
          toggleSoundBtn.classList.remove('muted');
          if (soundIcon) soundIcon.textContent = '🔊';
          if (soundStatusText) soundStatusText.textContent = 'Page Sound';
          playPageTurnSound();
          showToast('Page turn sound enabled', '🔊');
        } else {
          toggleSoundBtn.classList.add('muted');
          if (soundIcon) soundIcon.textContent = '🔇';
          if (soundStatusText) soundStatusText.textContent = 'Muted';
          showToast('Page turn sound muted', '🔇');
        }
      });
    }

    function updateUI(index) {
      // Update Quick Tabs
      tabs.forEach((tab, i) => {
        if (i === index) {
          tab.classList.add('active');
        } else {
          tab.classList.remove('active');
        }
      });

      // Update Pagination Dots
      dots.forEach((dot, i) => {
        if (i === index) {
          dot.classList.remove('bg-[#E2DBD0]');
          dot.classList.add('bg-[#581825]', 'w-4');
        } else {
          dot.classList.remove('bg-[#581825]', 'w-4');
          dot.classList.add('bg-[#E2DBD0]');
        }
      });

      // Update Indicator Text
      if (indicatorBadge) {
        indicatorBadge.textContent = `SPREAD 0${index + 1} OF 0${totalPages}`;
      }

      // Update Prev / Next Buttons State
      if (prevBtn) {
        prevBtn.disabled = (index === 0);
      }
      if (nextPageBtn) {
        nextPageBtn.disabled = (index === totalPages - 1);
      }
      if (cornerCurlBtn) {
        cornerCurlBtn.style.display = (index === totalPages - 1) ? 'none' : 'block';
      }

      // Refresh Lucide Icons
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    function flipToPage(targetIndex) {
      if (isFlipping) return;
      if (targetIndex === currentIndex) return;
      if (targetIndex < 0 || targetIndex >= totalPages) return;

      isFlipping = true;
      playPageTurnSound();

      const fromIndex = currentIndex;
      const isForward = targetIndex > fromIndex;
      const isDesktop = window.innerWidth >= 900;

      if (!isDesktop) {
        // --- MOBILE 3D CARD PEEL TRANSITION ---
        const animClass = isForward ? 'turn-forward' : 'turn-backward';
        spreads[fromIndex].classList.remove('active');
        spreads[targetIndex].classList.add('active', animClass);

        updateUI(targetIndex);
        currentIndex = targetIndex;

        setTimeout(() => {
          spreads[targetIndex].classList.remove(animClass);
          isFlipping = false;
        }, 680);
        return;
      }

      // --- DESKTOP 3D DUAL-PAGE SPREAD FLIP OVER SPIRAL SPINE ---
      const stage = document.createElement('div');
      stage.className = 'magazine-flip-stage';

      // 1. Static Underneath Left Page
      const staticLeft = document.createElement('div');
      staticLeft.className = 'stage-static-left';
      const leftSource = isForward ? spreads[fromIndex] : spreads[targetIndex];
      const leftPageEl = getLeftPanel(leftSource);
      if (leftPageEl) staticLeft.appendChild(leftPageEl.cloneNode(true));
      stage.appendChild(staticLeft);

      // 2. Static Underneath Right Page
      const staticRight = document.createElement('div');
      staticRight.className = 'stage-static-right';
      const rightSource = isForward ? spreads[targetIndex] : spreads[fromIndex];
      const rightPageEl = getRightPanel(rightSource);
      if (rightPageEl) staticRight.appendChild(rightPageEl.cloneNode(true));
      stage.appendChild(staticRight);

      // 3. Dynamic Drop Shadows
      const dropShadow = document.createElement('div');
      dropShadow.className = isForward ? 'page-landing-shadow-left' : 'page-landing-shadow-right';
      stage.appendChild(dropShadow);

      // 4. The 3D Flipping Leaf
      const leaf = document.createElement('div');
      leaf.className = `flip-leaf ${isForward ? 'flip-leaf-next' : 'flip-leaf-prev'}`;

      // Front Face
      const faceFront = document.createElement('div');
      faceFront.className = 'leaf-face leaf-front';
      const frontContentSource = isForward
        ? getRightPanel(spreads[fromIndex])
        : getLeftPanel(spreads[fromIndex]);
      if (frontContentSource) faceFront.appendChild(frontContentSource.cloneNode(true));

      const shadowFront = document.createElement('div');
      shadowFront.className = 'leaf-shadow leaf-shadow-front';
      faceFront.appendChild(shadowFront);
      leaf.appendChild(faceFront);

      // Back Face
      const faceBack = document.createElement('div');
      faceBack.className = 'leaf-face leaf-back';
      const backContentSource = isForward
        ? getLeftPanel(spreads[targetIndex])
        : getRightPanel(spreads[targetIndex]);
      if (backContentSource) faceBack.appendChild(backContentSource.cloneNode(true));

      const shadowBack = document.createElement('div');
      shadowBack.className = 'leaf-shadow leaf-shadow-back';
      faceBack.appendChild(shadowBack);
      leaf.appendChild(faceBack);

      stage.appendChild(leaf);

      // Temporarily hide original spread
      spreads[fromIndex].style.visibility = 'hidden';
      bookContainer.appendChild(stage);

      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }

      // Trigger animation
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          leaf.classList.add('flipping');
          dropShadow.classList.add('active');
        });
      });

      // Complete transition
      setTimeout(() => {
        if (stage.parentNode) {
          stage.parentNode.removeChild(stage);
        }

        spreads[fromIndex].classList.remove('active');
        spreads[fromIndex].style.visibility = '';
        spreads[targetIndex].classList.add('active');

        updateUI(targetIndex);
        currentIndex = targetIndex;
        isFlipping = false;
      }, 860);
    }

    // Prev Button
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
          flipToPage(currentIndex - 1);
        }
      });
    }

    // Next Button
    if (nextPageBtn) {
      nextPageBtn.addEventListener('click', () => {
        if (currentIndex < totalPages - 1) {
          flipToPage(currentIndex + 1);
        }
      });
    }

    // Corner Curl Trigger
    if (cornerCurlBtn) {
      cornerCurlBtn.addEventListener('click', () => {
        if (currentIndex < totalPages - 1) {
          flipToPage(currentIndex + 1);
        }
      });
    }

    // Quick Tab Clicks
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetPage = parseInt(tab.getAttribute('data-page'), 10);
        if (!isNaN(targetPage) && targetPage !== currentIndex) {
          flipToPage(targetPage);
        }
      });
    });

    // Keyboard Arrow Navigation
    window.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (activeTag === 'input' || activeTag === 'textarea') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (currentIndex < totalPages - 1) {
          flipToPage(currentIndex + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (currentIndex > 0) {
          flipToPage(currentIndex - 1);
        }
      }
    });

    // Touch Swipe Navigation for Mobile
    let touchStartX = 0;
    let touchEndX = 0;

    bookContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    bookContainer.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const threshold = 40;
      if (touchEndX < touchStartX - threshold) {
        if (currentIndex < totalPages - 1) {
          flipToPage(currentIndex + 1);
        }
      } else if (touchEndX > touchStartX + threshold) {
        if (currentIndex > 0) {
          flipToPage(currentIndex - 1);
        }
      }
    }

    // Expose flip function globally
    window.flipMagazineToPage = flipToPage;

    // Handle any elements with data-flip-target attribute (e.g. from Quick Scan)
    document.querySelectorAll('[data-flip-target]').forEach(el => {
      el.addEventListener('click', (e) => {
        const pageIndex = parseInt(el.getAttribute('data-flip-target'), 10);
        const projectName = el.getAttribute('data-project-name') || 'Project';
        if (!isNaN(pageIndex)) {
          if (typeof window.closeQuickScan === 'function') {
            window.closeQuickScan();
          }
          flipToPage(pageIndex);
          const projectsEl = document.getElementById('projects');
          if (projectsEl) {
            projectsEl.scrollIntoView({ behavior: 'smooth' });
          }
          showToast(`Unfolding ${projectName} in Interactive Magazine`, '📖');
        }
      });
    });

    // Initial state
    updateUI(0);
  }

  // ==========================================
  // 6. CONTACT FORM HANDLER
  // ==========================================
  function setupContactForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitFormBtn');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const subjectInput = document.getElementById('subject');
      const messageInput = document.getElementById('message');
      const hiddenSubject = document.getElementById('hiddenFormSubject');
      const hiddenReplyTo = document.getElementById('hiddenReplyTo');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const subject = subjectInput ? subjectInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      if (!name || !email || !message) {
        showToast('Please fill in all required fields.', '⚠️');
        return;
      }

      // Basic email validation
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        showToast('Please enter a valid email address.', '⚠️');
        return;
      }

      // Update hidden fields for standard post fallback
      if (hiddenSubject) {
        hiddenSubject.value = `[Portfolio Contact] ${subject || 'New Message'} - from ${name}`;
      }
      if (hiddenReplyTo) {
        hiddenReplyTo.value = email;
      }

      // Update button to loading state
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Delivering to Sakshi...</span> <span class="animate-spin inline-block">⏳</span>`;
      }

      try {
        const payload = {
          name: name,
          email: email,
          _replyto: email,
          subject: subject || `Portfolio Inquiry from ${name}`,
          _subject: `[Portfolio Inquiry] ${subject || 'New Message'} - from ${name}`,
          message: message,
          _template: 'table',
          _captcha: 'false'
        };

        const response = await fetch('https://formsubmit.co/ajax/sakshipathare5252@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          showToast(`Thank you, ${name}! Your message is on its way to sakshipathare5252@gmail.com`, '✅');
          form.reset();
        } else {
          throw new Error(`HTTP error status ${response.status}`);
        }
      } catch (err) {
        console.warn('FormSubmit AJAX delivery failed or blocked, initiating mailto fallback:', err);
        
        // Fallback to direct mailto link so no message is ever lost
        const mailtoSubject = encodeURIComponent(`[Portfolio] ${subject || 'Connecting with Sakshi'} - ${name}`);
        const mailtoBody = encodeURIComponent(`Hi Sakshi,\n\n${message}\n\n---\nFrom: ${name}\nEmail: ${email}`);
        window.location.href = `mailto:sakshipathare5252@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;
        
        showToast('Opening your email app to deliver message to Sakshi...', '✉️');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Send Message</span> <i data-lucide="send" class="w-4 h-4"></i>`;
          if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
          }
        }
      }
    });
  }

  // ==========================================
  // 6. BILLBOARD UNVEILING & QUICK SCAN DOSSIER
  // ==========================================
  function initQuickScanEngine() {
    const modal = document.getElementById('quickScanModal');
    const triggerBtn = document.getElementById('quickScanTriggerBtn');
    const closeBtn = document.getElementById('quickScanCloseBtn');
    const backdrop = document.getElementById('quickScanBackdrop');
    const heroOpenBtns = document.querySelectorAll('.quickScanOpenBtn');
    const navChips = document.querySelectorAll('.quick-nav-chip, .quickScanNavBtn');

    if (!modal) return;

    let isOpen = false;

    function openQuickScan() {
      if (isOpen) return;
      isOpen = true;
      modal.setAttribute('aria-hidden', 'false');
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      // Play soft ceremonial unveiling paper rustle
      try {
        if (typeof playRealisticPaperTurnSound === 'function') {
          playRealisticPaperTurnSound();
        }
      } catch (e) {}
    }

    function closeQuickScan() {
      if (!isOpen) return;
      isOpen = false;
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    // Expose quick scan functions globally
    window.closeQuickScan = closeQuickScan;
    window.openQuickScan = openQuickScan;

    function toggleQuickScan() {
      if (isOpen) {
        closeQuickScan();
      } else {
        openQuickScan();
      }
    }

    if (triggerBtn) {
      triggerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openQuickScan();
      });
    }

    heroOpenBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openQuickScan();
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeQuickScan();
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', () => {
        closeQuickScan();
      });
    }

    // Nav chips close drawer upon click
    navChips.forEach(chip => {
      chip.addEventListener('click', () => {
        closeQuickScan();
      });
    });

    // Keyboard Shortcuts: Esc to close, Cmd+K / Ctrl+K to toggle
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        closeQuickScan();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleQuickScan();
      }
    });
  }

  // ==========================================
  // 7. TOOLKIT STAGGERED SCROLL ANIMATIONS
  // ==========================================
  function initToolkitAnimations() {
    const items = document.querySelectorAll('.toolkit-reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const siblings = Array.from(entry.target.parentElement ? entry.target.parentElement.children : []);
        const idx = Math.max(0, siblings.indexOf(entry.target));
        entry.target.style.transitionDelay = `${Math.min(idx * 55, 385)}ms`;
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.04 });

    items.forEach(el => observer.observe(el));
  }

  // ==========================================
  // 8. PROJECT DETAILS POP-UP MODAL
  // ==========================================
  const PROJECT_DETAILS = {
    parikshit: {
      tag: 'PROJECT 01 // TEAM VISHWAM',
      title: 'Parikshit (परीक्षित)',
      subtitle: 'AI Codebase Mentor & Safe Code Editor',
      whatItDoes: 'Built with Team Vishwam, Parikshit helps programmers understand big or unfamiliar codebases quickly. Instead of guessing changes, it checks how files connect, suggests safe edits, and runs tests automatically so nothing breaks.',
      features: [
        'Reads full code folders and maps how functions connect.',
        'Writes edge-case tests to catch hidden bugs early.',
        'Shows clear pass/fail proof before applying any code change.'
      ],
      howItWorks: [
        '1. Scans the project structure using Tree-Sitter and ChromaDB.',
        '2. Gemini AI proposes clean, focused code fixes.',
        '3. Runs automated tests to verify the fix is safe.'
      ],
      tech: ['Next.js 15', 'TypeScript', 'Python FastAPI', 'Gemini 2.0', 'Tree-Sitter', 'ChromaDB'],
      liveUrl: 'https://parikshit-six.vercel.app/',
      liveLabel: 'Launch Live App',
      repos: [{ url: 'https://github.com/me13krishna/Parikshit', label: 'GitHub Repository' }]
    },
    prithvinet: {
      tag: 'PROJECT 02 // SOLO PROJECT',
      title: 'PrithviNet',
      subtitle: 'Green Social Network with Real Photo Proof',
      whatItDoes: 'Created as a solo project, PrithviNet is an environmental community platform where students and local groups log real green activities—such as planting trees and campus cleanups—backed by live GPS photo proof.',
      features: [
        'Photo uploads with live GPS location and timestamp.',
        'Community peer review to keep all green posts genuine.',
        'Interactive map showing local cleanups and planted trees.'
      ],
      howItWorks: [
        '1. User takes a geotagged photo of a green action.',
        '2. Community members review and verify the post.',
        '3. Verified actions update the map and earn Green Karma points.'
      ],
      tech: ['Next.js', 'React 19', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Leaflet Maps'],
      liveUrl: 'https://prithvinet-three.vercel.app/',
      liveLabel: 'Launch Live App',
      repos: [{ url: 'https://github.com/Sakshi-Pathare/PrithviNet', label: 'GitHub Repository' }]
    },
    crewforge: {
      tag: 'PROJECT 03 // TEAM TWINTECH • MIT INDIA HACKATHON',
      title: 'CrewForge AI',
      subtitle: 'AI Team Matching & Event Staffing Hub',
      whatItDoes: 'Built in a two-person duo with Team TwinTech for the MIT India National Hackathon. CrewForge AI helps organizers match people to the right team roles, build balanced squads, and track project tasks on simple Kanban boards.',
      features: [
        'Smart AI matching between applicant skills and open roles.',
        'Drag-and-drop Kanban boards for tracking team milestones.',
        'Built-in scheduling and team balance overview.'
      ],
      howItWorks: [
        '1. Organizers list event roles and required skills.',
        '2. AI scores applicants and suggests the best-fit crew.',
        '3. Teams collaborate on live task boards until launch.'
      ],
      tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL'],
      liveUrl: 'https://crewforge-ai.vercel.app/',
      liveLabel: 'Launch Live App',
      repos: [{ url: 'https://github.com/Sakshi-Pathare/CrewforgeAI', label: 'GitHub Repository' }]
    },
    netrax: {
      tag: 'PROJECT 04 // TEAM NETRA-X • SIH 2026',
      title: 'NETRA-X',
      subtitle: 'Dark-Web Threat Tracking & Clue Linking',
      whatItDoes: 'Built with Team NETRA-X for Smart India Hackathon (SIH 2026). NETRA-X monitors dark-web activity and connects small digital clues into clear visual graphs so investigators can track threats.',
      features: [
        'Tracks dark-web activity and links hidden clues visually.',
        'Maps connected entities and wallet trails into clear graphs.',
        'Live command console for fast security monitoring.'
      ],
      howItWorks: [
        '1. Collects threat signals across dark-web sources.',
        '2. Links related entities into an interactive threat graph.',
        '3. Lets investigators inspect evidence in a clean dashboard.'
      ],
      tech: ['Next.js', 'Python', 'Tor Network', 'Graph Analytics', 'Tailwind CSS'],
      liveUrl: 'https://onnetra.in/',
      liveLabel: 'Launch Live Portal',
      repos: [{ url: 'https://github.com/me13krishna/NETRA-X', label: 'NETRA-X Repo' }]
    },
    netravote: {
      tag: 'PROJECT 05 // TEAM NETRA-X • SIH 2026',
      title: 'NETRA-VOTE',
      subtitle: 'Tamper-Proof & Verifiable Online Voting',
      whatItDoes: 'Built with Team NETRA-X for Smart India Hackathon (SIH 2026). NETRA-VOTE provides secure digital voting where every ballot is protected from tampering and voters receive verifiable receipts.',
      features: [
        'Gives voters cryptographic SHA-256 verification receipts.',
        'Protects ballot integrity against unauthorized changes.',
        'Simple, accessible voting interface for quick verification.'
      ],
      howItWorks: [
        '1. Voter casts their ballot through a secure digital session.',
        '2. System generates a verifiable cryptographic receipt.',
        '3. Audit checks confirm votes without exposing voter identity.'
      ],
      tech: ['Next.js', 'Python', 'SHA-256 Cryptography', 'Audit Receipts', 'Tailwind CSS'],
      liveUrl: 'https://netra-vote.onrender.com/',
      liveLabel: 'Launch Live Portal',
      repos: [{ url: 'https://github.com/me13krishna/NETRA-X-Vote', label: 'NETRA-Vote Repo' }]
    },
    prakrushti: {
      tag: 'PROJECT 05 // TEAM VISHWAM • INDRADHANU 2026',
      title: 'PRAKRUshTI (प्रकृति)',
      subtitle: 'AI Climate Health Platform (5 Elements)',
      whatItDoes: 'Built with Team Vishwam for the Indradhanu 2026 Climate Challenge. PRAKRUshTI uses AI to track environmental health across five natural elements—Earth (Soil), Water, Fire (Heat), Air, and Sky—and turns climate data into simple local action steps.',
      features: [
        'Five clear health views: Soil, Water, Heat, Air, and Atmosphere.',
        'Live Air Quality (AQI), water level, and heat tracking.',
        'Early climate alerts with practical community action plans.'
      ],
      howItWorks: [
        '1. Pulls climate and satellite signals for each of the 5 elements.',
        '2. Gemini AI scores environmental health and spots risks.',
        '3. Suggests clear local steps for restoration and safety.'
      ],
      tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Satellite Data', 'Gemini AI', 'Vercel'],
      liveUrl: 'https://prakrushti.vercel.app/',
      liveLabel: 'Launch Live App',
      repos: [{ url: 'https://github.com/me13krishna/Indradhanu-PRAKRUshTI', label: 'GitHub Repository' }]
    },
    vasundhara: {
      tag: 'PROJECT 06 // CIVIC ECO-GIS',
      title: 'Vasundhara AI',
      subtitle: 'Smart Litter Reporting, Hotspot Maps & Cleanups',
      whatItDoes: 'Vasundhara AI helps citizens and city teams report public litter using GPS photos, group repeat waste hotspots on an interactive map, and verify completed cleanups with before-and-after photo proof.',
      features: [
        'YOLOv8 AI detects and scores litter from uploaded photos.',
        'Interactive Leaflet map highlights repeat city waste hotspots.',
        'Dispatches cleanup tasks and checks before/after proof.'
      ],
      howItWorks: [
        '1. Citizen snaps a photo of litter with exact GPS coordinates.',
        '2. AI scores severity and maps it to the right city ward.',
        '3. Cleanup crew clears the spot and uploads verified proof.'
      ],
      tech: ['FastAPI', 'React 18', 'Leaflet GIS', 'YOLOv8', 'PostgreSQL', 'Docker'],
      liveUrl: 'https://vasundhara-ai.vercel.app/',
      liveLabel: 'Launch Live App',
      repos: [{ url: 'https://github.com/Sakshi-Pathare/VasundharaAI', label: 'GitHub Repository' }]
    },
    clashofbytes: {
      tag: 'PROJECT 07 // CG • DSA • JAVA OOP',
      title: 'Clash of Bytes',
      subtitle: '2D Retro Fighting Game & Player Portal',
      whatItDoes: 'A 2D retro arcade fighting game and two-player login portal that brings together four core Computer Science subjects: Computer Graphics (C++ OpenGL), Data Structures & Algorithms (DSA), Computer Architecture (COA), and Java OOP.',
      features: [
        'Two-player Supabase login portal and character lobby.',
        'C++ OpenGL 2D fighting arena + Java Swing desktop launcher.',
        'Built-in DSA speed benchmarks and Java OOP test suite (13/13).'
      ],
      howItWorks: [
        '1. Players sign in through the web portal or Java Swing launcher.',
        '2. C++ OpenGL runs smooth 2D combat and sprite collision.',
        '3. Match history, standings, and DSA benchmarks stay synced.'
      ],
      tech: ['Java 21 & Swing', 'C++ OpenGL', 'Supabase', 'DSA', 'Vercel'],
      liveUrl: 'https://clash-of-bytes-game-frontend.vercel.app/',
      liveLabel: 'Launch Live Portal',
      repos: [{ url: 'https://github.com/Sakshi-Pathare/ClashOfBytesGame', label: 'GitHub Repository' }]
    }
  };

  function initProjectDetailsModal() {
    const modal = document.getElementById('projectDetailsModal');
    const backdrop = document.getElementById('projectModalBackdrop');
    const closeBtn = document.getElementById('projectModalCloseBtn');
    const tagEl = document.getElementById('modalProjectTag');
    const titleEl = document.getElementById('modalProjectTitle');
    const subtitleEl = document.getElementById('modalProjectSubtitle');
    const whatEl = document.getElementById('modalWhatItDoes');
    const featuresEl = document.getElementById('modalFeaturesList');
    const howEl = document.getElementById('modalHowItWorksList');
    const techEl = document.getElementById('modalTechList');
    const actionsEl = document.getElementById('modalActionsRow');

    if (!modal) return;

    function openModal(id) {
      const data = PROJECT_DETAILS[id];
      if (!data) return;

      if (tagEl) tagEl.textContent = data.tag;
      if (titleEl) titleEl.textContent = data.title;
      if (subtitleEl) subtitleEl.textContent = data.subtitle;
      if (whatEl) whatEl.textContent = data.whatItDoes;

      if (featuresEl) {
        featuresEl.innerHTML = data.features
          .map(f => `<li class="flex items-start gap-2"><span class="text-[#6b1d2a] font-bold">•</span><span>${f}</span></li>`)
          .join('');
      }
      if (howEl) {
        howEl.innerHTML = data.howItWorks
          .map(h => `<li>${h}</li>`)
          .join('');
      }
      if (techEl) {
        techEl.innerHTML = data.tech
          .map(t => `<span class="px-2.5 py-1 rounded-md bg-[#efe6d6] border border-[#6b1d2a]/15 text-[11px] font-mono font-medium text-[#2a1215]">${t}</span>`)
          .join('');
      }
      if (actionsEl) {
        const repoLinks = data.repos
          .map(r => `<a href="${r.url}" target="_blank" rel="noopener noreferrer" class="btn-code-source">${r.label} ↗</a>`)
          .join('');
        actionsEl.innerHTML = `
          <a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-live-launch">
            <span>🚀 ${data.liveLabel}</span>
          </a>
          ${repoLinks}
          <button type="button" id="modalFooterCloseBtn" class="ml-auto px-4 py-2 rounded-lg bg-[#efe6d6] hover:bg-[#6b1d2a] text-[#2a1215] hover:text-[#efe6d6] text-xs font-mono font-bold transition-all">
            Close
          </button>
        `;
        const footerClose = document.getElementById('modalFooterCloseBtn');
        if (footerClose) footerClose.addEventListener('click', closeModal);
      }

      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-project-detail]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-project-detail');
        openModal(id);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  // ==========================================
  // 9. EDUCATION ROADMAP PATH & RESULT UPLOADER
  // ==========================================
  function initEducationRoadmap() {
    const container = document.getElementById('educationRoadmap');
    const svg = document.getElementById('roadmapSvg');
    const glowPath = document.getElementById('roadmapGlowPath');
    const dashPath = document.getElementById('roadmapDashPath');
    const nodes = document.querySelectorAll('[data-roadmap-node]');
    const steps = document.querySelectorAll('.roadmap-step');

    // Align S-curve SVG path directly through the 3 node centers
    function alignPath() {
      if (!container || !svg || !glowPath || !dashPath || nodes.length < 3) return;
      if (window.innerWidth < 768) return;

      const cRect = container.getBoundingClientRect();
      if (cRect.width === 0 || cRect.height === 0) return;

      svg.setAttribute('viewBox', `0 0 ${cRect.width} ${cRect.height}`);

      const pts = Array.from(nodes).map(node => {
        const r = node.getBoundingClientRect();
        return {
          x: r.left - cRect.left + r.width / 2,
          y: r.top - cRect.top + r.height / 2
        };
      });

      const swing = Math.min(180, cRect.width * 0.18);
      const p0 = pts[0];
      const p1 = pts[1];
      const p2 = pts[2];

      const d = `M ${p0.x} ${p0.y} ` +
        `C ${p0.x + swing} ${p0.y + (p1.y - p0.y) * 0.32}, ${p1.x + swing} ${p1.y - (p1.y - p0.y) * 0.32}, ${p1.x} ${p1.y} ` +
        `C ${p1.x - swing} ${p1.y + (p2.y - p1.y) * 0.32}, ${p2.x - swing} ${p2.y - (p2.y - p1.y) * 0.32}, ${p2.x} ${p2.y}`;

      glowPath.setAttribute('d', d);
      dashPath.setAttribute('d', d);
    }

    alignPath();
    window.addEventListener('resize', alignPath);
    window.addEventListener('load', alignPath);
    setTimeout(alignPath, 300);

    // Scroll-triggered reveal for roadmap steps
    if (steps.length) {
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries, observer) => {
          entries.forEach((entry, i) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.remove('roadmap-hidden');
            entry.target.classList.add('roadmap-visible');
            setTimeout(alignPath, 150);
            observer.unobserve(entry.target);
          });
        }, { threshold: 0.04 });
        steps.forEach(s => obs.observe(s));
      } else {
        steps.forEach(s => {
          s.classList.remove('roadmap-hidden');
          s.classList.add('roadmap-visible');
        });
      }
    }

    // Result Upload & Viewer Modal Logic
    const RESULT_META = {
      ssc: { tag: 'SSC • 10TH GRADE', title: 'SSMEMS, Pune — 91.0% Result' },
      hsc: { tag: 'HSC SCIENCE • 12TH GRADE', title: "St. Mira's College for Girls — 88.5% Result" },
      btech: { tag: 'B.TECH CSE • MIT AOE', title: 'MIT Academy of Engineering — 9.14 CGPA Result' }
    };

    const modal = document.getElementById('resultViewerModal');
    const backdrop = document.getElementById('resultModalBackdrop');
    const closeBtn = document.getElementById('resultModalCloseBtn');
    const footerClose = document.getElementById('resultModalFooterClose');
    const tagEl = document.getElementById('resultModalTag');
    const titleEl = document.getElementById('resultModalTitle');
    const bodyEl = document.getElementById('resultModalBody');
    const modalFileInput = document.getElementById('resultModalFileInput');
    let activeKey = null;

    function renderResultBody(key) {
      if (!bodyEl) return;
      const saved = localStorage.getItem(`edu_result_${key}`);
      if (!saved) {
        bodyEl.innerHTML = `
          <div class="py-8 px-4 space-y-2">
            <div class="text-3xl">📄</div>
            <p class="font-display font-bold text-base text-[#2a1215]">Result Preview Unavailable</p>
            <p class="text-xs text-ink-muted max-w-xs mx-auto">
              Result file is not available in this browser session yet.
            </p>
          </div>
        `;
        return;
      }

      try {
        const { name, type, dataUrl } = JSON.parse(saved);
        if (type && type.startsWith('image/')) {
          bodyEl.innerHTML = `
            <div class="w-full space-y-2">
              <img src="${dataUrl}" alt="${name}" class="max-h-[55vh] mx-auto rounded-lg shadow-md object-contain">
              <p class="text-[11px] font-mono text-ink-subtle">${name}</p>
            </div>
          `;
        } else {
          bodyEl.innerHTML = `
            <div class="w-full space-y-2">
              <iframe src="${dataUrl}" title="${name}" class="w-full h-[55vh] rounded-lg border border-[#6b1d2a]/20 bg-white"></iframe>
              <p class="text-[11px] font-mono text-ink-subtle">${name}</p>
            </div>
          `;
        }
      } catch (err) {
        bodyEl.innerHTML = `<p class="text-xs text-ink-muted">Unable to preview file. Please upload again.</p>`;
      }
    }

    function openResultModal(key) {
      if (!modal) return;
      activeKey = key;
      const meta = RESULT_META[key] || { tag: 'ACADEMIC RESULT', title: 'Result Preview' };
      if (tagEl) tagEl.textContent = meta.tag;
      if (titleEl) titleEl.textContent = meta.title;
      renderResultBody(key);
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeResultModal() {
      if (!modal) return;
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    function handleFileUpload(key, file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          localStorage.setItem(`edu_result_${key}`, JSON.stringify({
            name: file.name,
            type: file.type,
            dataUrl: e.target.result
          }));
          showToast(`Uploaded result for ${key.toUpperCase()}!`, '📄');
          openResultModal(key);
        } catch (err) {
          showToast('File is too large for browser storage. Try a smaller image or PDF.', '⚠️');
        }
      };
      reader.readAsDataURL(file);
    }

    document.querySelectorAll('[data-view-result]').forEach(btn => {
      btn.addEventListener('click', () => {
        openResultModal(btn.getAttribute('data-view-result'));
      });
    });

    document.querySelectorAll('[data-upload-result]').forEach(input => {
      input.addEventListener('change', (e) => {
        const key = input.getAttribute('data-upload-result');
        const file = e.target.files && e.target.files[0];
        if (file) handleFileUpload(key, file);
        input.value = '';
      });
    });

    if (modalFileInput) {
      modalFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file && activeKey) handleFileUpload(activeKey, file);
        modalFileInput.value = '';
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeResultModal);
    if (footerClose) footerClose.addEventListener('click', closeResultModal);
    if (backdrop) backdrop.addEventListener('click', closeResultModal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
        closeResultModal();
      }
    });
  }

  // ==========================================
  // 10. HERO SMOOTH TYPEWRITER ANIMATION
  // ==========================================
  function initHeroTypewriter() {
    const target = document.getElementById('heroTypedTarget');
    if (!target) return;

    const lines = [
      { text: 'Curious Learner.', className: '' },
      { text: 'Hands-On Builder.', className: 'italic text-[#6b1d2a]' },
      { text: 'Learning by Doing.', className: '' }
    ];

    // Clear static fallback and build 3 line spans + moving caret
    target.innerHTML = '';
    const caret = document.createElement('span');
    caret.className = 'hero-caret';
    caret.setAttribute('aria-hidden', 'true');

    const lineEls = lines.map((line, idx) => {
      const span = document.createElement('span');
      if (line.className) span.className = line.className;
      target.appendChild(span);
      if (idx < lines.length - 1) {
        target.appendChild(document.createElement('br'));
      }
      return span;
    });

    let lineIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    lineEls[0].after(caret);

    function tick() {
      const current = lines[lineIdx];
      if (!current) return;

      if (!isDeleting) {
        if (charIdx < current.text.length) {
          charIdx++;
          lineEls[lineIdx].textContent = current.text.slice(0, charIdx);
          lineEls[lineIdx].after(caret);
          const jitter = 36 + Math.floor(Math.random() * 22);
          setTimeout(tick, jitter);
        } else if (lineIdx < lines.length - 1) {
          lineIdx++;
          charIdx = 0;
          setTimeout(() => {
            lineEls[lineIdx].after(caret);
            tick();
          }, 180);
        } else {
          // Finished all 3 lines: pause, then start erasing on loop
          isDeleting = true;
          setTimeout(tick, 2200);
        }
      } else {
        if (charIdx > 0) {
          charIdx--;
          lineEls[lineIdx].textContent = current.text.slice(0, charIdx);
          lineEls[lineIdx].after(caret);
          setTimeout(tick, 18);
        } else if (lineIdx > 0) {
          lineIdx--;
          charIdx = lines[lineIdx].text.length;
          lineEls[lineIdx].after(caret);
          setTimeout(tick, 40);
        } else {
          // Finished erasing all lines: pause briefly and re-type
          isDeleting = false;
          setTimeout(tick, 350);
        }
      }
    }

    setTimeout(tick, 220);
  }

  // ==========================================
  // 11. EXPERIENCE & CERTIFICATES TABS
  // ==========================================
  function initExperienceTabs() {
    const tabBtns = document.querySelectorAll('[data-exp-tab]');
    const hackathonsPanel = document.getElementById('expTabHackathons');
    const certificatesPanel = document.getElementById('expTabCertificates');
    if (!tabBtns.length || !hackathonsPanel || !certificatesPanel) return;

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-exp-tab');

        tabBtns.forEach(b => {
          const isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });

        if (target === 'hackathons') {
          certificatesPanel.classList.add('hidden');
          certificatesPanel.classList.remove('active-panel');
          hackathonsPanel.classList.remove('hidden');
          hackathonsPanel.classList.add('active-panel');
        } else {
          hackathonsPanel.classList.add('hidden');
          hackathonsPanel.classList.remove('active-panel');
          certificatesPanel.classList.remove('hidden');
          certificatesPanel.classList.add('active-panel');
        }
      });
    });

    // Category Filter Tabs inside Certificates Vault
    const filterBtns = document.querySelectorAll('[data-cert-filter]');
    const vaultItems = document.querySelectorAll('[data-cert-group]');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-cert-filter');
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        vaultItems.forEach(item => {
          const group = item.getAttribute('data-cert-group');
          const show = filter === 'all' || group === filter;
          item.classList.toggle('hidden', !show);
        });
      });
    });

    // Fast Certificate Preview via Cached Google Drive Thumbnails (Instant Load + Iframe Fallback)
    const modal = document.getElementById('resultViewerModal');
    const tagEl = document.getElementById('resultModalTag');
    const titleEl = document.getElementById('resultModalTitle');
    const bodyEl = document.getElementById('resultModalBody');

    const getCertThumbUrl = (id) => `https://drive.google.com/thumbnail?id=${id}&sz=w1600`;
    const certPreloadCache = new Map();

    function preloadCertThumbnail(id) {
      if (!id || certPreloadCache.has(id)) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = getCertThumbUrl(id);
      certPreloadCache.set(id, img);
    }

    // Preload all certificate thumbnails quietly after page load + on hover
    const certChips = Array.from(document.querySelectorAll('[data-cert-id]'));
    const warmCertCache = () => {
      certChips.forEach((chip, idx) => {
        const id = chip.getAttribute('data-cert-id');
        setTimeout(() => preloadCertThumbnail(id), idx * 45);
      });
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(warmCertCache, { timeout: 1500 });
    } else {
      setTimeout(warmCertCache, 600);
    }

    document.querySelectorAll('[data-local-cert]').forEach(btn => {
      btn.addEventListener('click', () => {
        const path = btn.getAttribute('data-local-cert');
        const title = btn.getAttribute('data-cert-title') || 'Certificate';
        const cat = btn.getAttribute('data-cert-cat') || 'CERTIFICATE';
        if (!modal || !bodyEl) return;

        if (tagEl) tagEl.textContent = cat.toUpperCase();
        if (titleEl) titleEl.textContent = title;
        bodyEl.innerHTML = `
          <div class="w-full space-y-3">
            <iframe src="${path}" title="${title}" class="w-full h-[58vh] rounded-lg border border-[#6b1d2a]/20 bg-white"></iframe>
            <div class="flex items-center justify-end">
              <a href="${path}" target="_blank" rel="noopener noreferrer" class="text-xs font-mono font-bold text-[#6b1d2a] hover:underline">
                Open PDF in New Tab ↗
              </a>
            </div>
          </div>
        `;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      });
    });

    certChips.forEach(chip => {
      const id = chip.getAttribute('data-cert-id');
      chip.addEventListener('mouseenter', () => preloadCertThumbnail(id), { once: true });
      chip.addEventListener('focus', () => preloadCertThumbnail(id), { once: true });

      chip.addEventListener('click', () => {
        const title = chip.getAttribute('data-cert-title') || 'Certificate';
        const cat = chip.getAttribute('data-cert-cat') || 'CERTIFICATE';
        if (!modal || !bodyEl) return;

        if (tagEl) tagEl.textContent = cat.toUpperCase();
        if (titleEl) titleEl.textContent = title;

        const thumbUrl = getCertThumbUrl(id);
        const cached = certPreloadCache.get(id);
        const isReady = cached && cached.complete && cached.naturalWidth > 0;

        bodyEl.innerHTML = `
          <div class="w-full space-y-3">
            <div id="certPreviewStage" class="relative w-full min-h-[240px] max-h-[62vh] flex items-center justify-center rounded-lg border border-[#6b1d2a]/20 bg-[#0d1224]/5 overflow-hidden">
              ${isReady ? '' : '<div id="certLoadingBadge" class="absolute inset-0 flex items-center justify-center text-xs font-mono text-ink-subtle">Loading certificate...</div>'}
              <img id="certPreviewImg" src="${thumbUrl}" alt="${title}" class="w-full max-h-[60vh] object-contain mx-auto rounded-lg transition-opacity duration-200 ${isReady ? 'opacity-100' : 'opacity-0'}" />
            </div>
            <div class="flex items-center justify-end">
              <a href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener noreferrer" class="text-xs font-mono font-bold text-[#6b1d2a] hover:underline">
                Open Original in Google Drive ↗
              </a>
            </div>
          </div>
        `;

        const imgEl = document.getElementById('certPreviewImg');
        const loadingEl = document.getElementById('certLoadingBadge');
        const stageEl = document.getElementById('certPreviewStage');

        if (imgEl && !isReady) {
          imgEl.addEventListener('load', () => {
            imgEl.classList.remove('opacity-0');
            imgEl.classList.add('opacity-100');
            if (loadingEl) loadingEl.remove();
          }, { once: true });

          imgEl.addEventListener('error', () => {
            if (!stageEl) return;
            stageEl.innerHTML = `<iframe src="https://drive.google.com/file/d/${id}/preview" title="${title}" class="w-full h-[58vh] rounded-lg border-0 bg-white" allow="autoplay"></iframe>`;
          }, { once: true });
        }

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      });
    });
  }

  // ==========================================
  // 12. DARK / LIGHT THEME TOGGLE
  // ==========================================
  function initThemeToggle() {
    const btn = document.getElementById('themeToggleBtn');
    const icon = document.getElementById('themeToggleIcon');
    if (!btn) return;

    function syncIcon() {
      const isDark = document.documentElement.classList.contains('dark');
      if (icon) icon.textContent = isDark ? '☀️' : '🌙';
      btn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    }

    syncIcon();

    btn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      try {
        localStorage.setItem('portfolio_theme', isDark ? 'dark' : 'light');
      } catch (e) {}
      syncIcon();
      showToast(isDark ? 'Dark Mode enabled' : 'Light Mode enabled', isDark ? '🌙' : '☀️');
    });
  }

  // ==========================================
  // 13. SCROLL REVEAL ANIMATIONS (FRAMER-INSPIRED)
  // ==========================================
  function initScrollRevealAnimations() {
    const targets = document.querySelectorAll(
      'section:not(#hero) > div, .editorial-card, .exp-card'
    );
    if (!targets.length) return;

    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    targets.forEach((el, idx) => {
      el.classList.add('motion-reveal');
      el.style.transitionDelay = `${(idx % 3) * 60}ms`;
    });

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    targets.forEach((el) => observer.observe(el));
  }

  // ==========================================
  // 14. INITIALIZATION
  // ==========================================
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initLiveClock();
    setupClipboardButtons();
    initMagazineFlipBook();
    setupContactForm();
    initQuickScanEngine();
    initToolkitAnimations();
    initProjectDetailsModal();
    initEducationRoadmap();
    initHeroTypewriter();
    initExperienceTabs();
    initScrollRevealAnimations();

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  });

})();
