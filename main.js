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
        indicatorBadge.textContent = `PROJECT 0${index + 1} OF 0${totalPages}`;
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
        }, 760);
        return;
      }

      // --- DESKTOP 3D DUAL-PAGE SPREAD FLIP OVER SPINE ---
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
  // 7. INITIALIZATION
  // ==========================================
  document.addEventListener('DOMContentLoaded', () => {
    initLiveClock();
    setupClipboardButtons();
    initMagazineFlipBook();
    setupContactForm();
    initQuickScanEngine();

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  });

})();
