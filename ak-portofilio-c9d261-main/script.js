// ==========================================
// 1. MOBILE MENU & CURSOR GLOW
// ==========================================
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});

nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

const cursorGlow = document.querySelector('.cursor-glow');
window.addEventListener('pointermove', e => {
  if (cursorGlow) {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  }
}, { passive: true });

// ==========================================
// 2. INTERSECTION OBSERVER & REEL SCROLL
// ==========================================
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const track = document.querySelector('#reelTrack');
document.querySelector('.reel-prev')?.addEventListener('click', () => track?.scrollBy({ left: -260, behavior: 'smooth' }));
document.querySelector('.reel-next')?.addEventListener('click', () => track?.scrollBy({ left: 260, behavior: 'smooth' }));

// ==========================================
// 3. TOAST & COUNT-UP
// ==========================================
const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}

const countObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    const el = entry.target;
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (Number.isFinite(target)) {
      let start = 0;
      const duration = 900;
      const t0 = performance.now();
      function tick(now) {
        const p = Math.min((now - t0) / duration, 1);
        start = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = start + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    countObserver.unobserve(el);
  }
}), { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

// ==========================================
// 4. HERO PORTRAIT PARALLAX
// ==========================================
const heroSection = document.querySelector('.hero');
const heroPerson = document.querySelector('.hero-person');
const heroOrb = document.querySelector('.hero-orb');
let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    if (heroSection && window.innerWidth > 700) {
      const rect = heroSection.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      if (heroPerson) heroPerson.style.translate = `0 ${progress * 18}px`;
      if (heroOrb) heroOrb.style.translate = `0 ${progress * 10}px`;
    }
    scrollTicking = false;
  });
}, { passive: true });

// ==========================================
// 5. PROJECT INQUIRY MODAL LOGIC
// ==========================================
const modalBackdrop = document.getElementById('projectModal');
const modalCloseBtn = document.getElementById('modalClose');
const openModalTriggers = document.querySelectorAll('[data-open-modal], a[href="#contact"]');
const inquiryForm = document.getElementById('projectInquiryForm');
const successState = document.getElementById('successState');
const closeSuccessBtn = document.getElementById('closeSuccessBtn');

function openModal(e) {
  if (e) e.preventDefault();
  if (modalBackdrop) {
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal() {
  if (modalBackdrop) {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

openModalTriggers.forEach(btn => {
  btn.addEventListener('click', openModal);
});

modalCloseBtn?.addEventListener('click', closeModal);
modalBackdrop?.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalBackdrop?.classList.contains('open')) {
    closeModal();
  }
});

// Pill Selectors
const servicePills = document.querySelectorAll('#servicePills .pill-option');
const selectedServicesInput = document.getElementById('selectedServices');
let selectedServicesSet = new Set();

servicePills.forEach(pill => {
  pill.addEventListener('click', () => {
    const val = pill.getAttribute('data-value');
    if (selectedServicesSet.has(val)) {
      selectedServicesSet.delete(val);
      pill.classList.remove('active');
    } else {
      selectedServicesSet.add(val);
      pill.classList.add('active');
    }
    if (selectedServicesInput) {
      selectedServicesInput.value = Array.from(selectedServicesSet).join(', ');
    }
  });
});

const projectTypePills = document.querySelectorAll('#projectTypePills .pill-option');
const selectedProjectTypeInput = document.getElementById('selectedProjectType');
projectTypePills.forEach(pill => {
  pill.addEventListener('click', () => {
    projectTypePills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    if (selectedProjectTypeInput) {
      selectedProjectTypeInput.value = pill.getAttribute('data-value');
    }
  });
});

const budgetPills = document.querySelectorAll('#budgetPills .pill-option');
const selectedBudgetInput = document.getElementById('selectedBudget');
budgetPills.forEach(pill => {
  pill.addEventListener('click', () => {
    budgetPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    if (selectedBudgetInput) {
      selectedBudgetInput.value = pill.getAttribute('data-value');
    }
  });
});

// ==========================================
// 5.1 FORM SUBMISSION — FORMSPREE EMAIL DELIVERY
// ==========================================
const submitBtn = document.getElementById('submitBtn');
const formStatusMsg = document.getElementById('formStatusMsg');

// IMPORTANT: Replace YOUR_FORM_ID with the real ID from your Formspree dashboard.
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mrpejjep';

inquiryForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nameInput = document.getElementById('userName');
  const emailInput = document.getElementById('userEmail');
  const phoneInput = document.getElementById('userPhone');
  const detailsInput = document.getElementById('projectDetails');

  let isValid = true;

  if (nameInput && !nameInput.value.trim()) {
    nameInput.closest('.form-group')?.classList.add('error');
    isValid = false;
  } else if (nameInput) {
    nameInput.closest('.form-group')?.classList.remove('error');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailInput && !emailRegex.test(emailInput.value.trim())) {
    emailInput.closest('.form-group')?.classList.add('error');
    isValid = false;
  } else if (emailInput) {
    emailInput.closest('.form-group')?.classList.remove('error');
  }

  // Validate mandatory 10-digit Indian mobile number
  const phoneRegex = /^[0-9]{10}$/;
  if (phoneInput && !phoneRegex.test(phoneInput.value.trim())) {
    phoneInput.closest('.form-group')?.classList.add('error');
    isValid = false;
  } else if (phoneInput) {
    phoneInput.closest('.form-group')?.classList.remove('error');
  }

  if (detailsInput && !detailsInput.value.trim()) {
    detailsInput.closest('.form-group')?.classList.add('error');
    isValid = false;
  } else if (detailsInput) {
    detailsInput.closest('.form-group')?.classList.remove('error');
  }

  if (!isValid) {
    if (formStatusMsg) {
      formStatusMsg.textContent = 'Please complete the required fields correctly.';
    }
    return;
  }

  if (FORMSPREE_ENDPOINT.includes('YOUR_FORM_ID')) {
    if (formStatusMsg) {
      formStatusMsg.textContent =
        'Email setup is incomplete. Add your Formspree form ID in script.js.';
    }
    return;
  }

  const formData = {
    name: nameInput?.value.trim() || '',
    email: emailInput?.value.trim() || '',
    phone: phoneInput?.value.trim() || '',
    services: selectedServicesInput?.value || 'None selected',
    project_type: selectedProjectTypeInput?.value || 'One-Time Project',
    budget: selectedBudgetInput?.value || "Let's Discuss",
    details: detailsInput?.value.trim() || '',
    reference_link: document.getElementById('refLink')?.value.trim() || '',
    company: document.getElementById('companyName')?.value.trim() || ''
  };

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'SENDING INQUIRY...';
  }

  if (formStatusMsg) {
    formStatusMsg.textContent = '';
    formStatusMsg.className = 'form-status-msg';
  }

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    if (!response.ok) {
      let errorMessage = 'Could not send your inquiry. Please try again.';
      try {
        const result = await response.json();
        if (result?.errors?.length) {
          errorMessage = result.errors.map(error => error.message).join(' ');
        }
      } catch (_) {
        // Keep the generic error message if the response is not JSON.
      }
      throw new Error(errorMessage);
    }

    // Show the success state only when Formspree accepts the submission.
    if (inquiryForm) inquiryForm.style.display = 'none';
    if (successState) successState.style.display = 'flex';

    inquiryForm?.reset();

    selectedServicesSet.clear();
    servicePills.forEach(p => p.classList.remove('active'));

    // Restore the default single-select options after the form reset.
    if (selectedProjectTypeInput) selectedProjectTypeInput.value = 'One-Time Project';
    if (selectedBudgetInput) selectedBudgetInput.value = "Let's Discuss";

    projectTypePills.forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-value') === 'One-Time Project');
    });
    budgetPills.forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-value') === "Let's Discuss");
    });

  } catch (err) {
    if (formStatusMsg) {
      formStatusMsg.textContent =
        err.message || 'Could not send your inquiry. Please try again.';
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = "LET'S CREATE SOMETHING <span>↗</span>";
    }
  }
});

closeSuccessBtn?.addEventListener('click', () => {
  closeModal();
  setTimeout(() => {
    if (successState) successState.style.display = 'none';
    if (inquiryForm) inquiryForm.style.display = 'flex';
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = "LET'S CREATE SOMETHING <span>↗</span>";
    }
    if (formStatusMsg) {
      formStatusMsg.textContent = '';
      formStatusMsg.className = 'form-status-msg';
    }
  }, 300);
});


// ==========================================
// 6. WORKS PAGE DETAIL MODAL
// ==========================================
const detailModal = document.getElementById('projectDetailModal');
const detailModalClose = document.getElementById('detailModalClose');
const modalTitle = document.getElementById('modalProjectTitle');
const modalDesc = document.getElementById('modalProjectDesc');
const modalTags = document.getElementById('modalProjectTags');

const projectDataDetails = {
  finsight: {
    title: "FinSight",
    desc: "A comprehensive personal finance dashboard built with React and modern UI components. Features automated expense categorization, net worth tracking, and portfolio analysis tools.",
    tags: ["Mobile App", "FinTech", "React"]
  },
  karchapani: {
    title: "KarchaPani",
    desc: "Smart expense tracking and group expense splitting application designed for seamless daily calculations among friends and roommates.",
    tags: ["Mobile App", "Personal Finance", "UI/UX"]
  },
  circleup: {
    title: "Circle Up",
    desc: "A community-focused social and networking app featuring real-time nearby matching, interactive profiles, and secure messaging.",
    tags: ["Mobile App", "Social", "Node.js"]
  },
  infoque: {
    title: "Infoque Verify",
    desc: "Secure digital identity and Aadhaar QR code verification platform built for enterprises and hospitality clients to streamline visitor management.",
    tags: ["Web App", "Identity Verification", "Security"]
  },
  cinematic: {
    title: "Cinematic Travel Edit",
    desc: "High-end cinematic travel vlog edited in Adobe Premiere Pro with custom sound design, advanced color grading, and speed ramping.",
    tags: ["Video Editing", "Premiere Pro", "Color Grading"]
  },
  motion: {
    title: "Fitness Commercial Motion",
    desc: "Energetic promotional commercial featuring custom motion graphics, kinetic typography, and high-impact audio sync.",
    tags: ["Motion Graphics", "After Effects", "Commercial"]
  }
};

document.querySelectorAll('[data-project-modal]').forEach(card => {
  card.addEventListener('click', () => {
    const key = card.getAttribute('data-project-modal');
    const info = projectDataDetails[key];
    if (info && detailModal) {
      if (modalTitle) modalTitle.textContent = info.title;
      if (modalDesc) modalDesc.textContent = info.desc;
      if (modalTags) modalTags.innerHTML = info.tags.map(t => `<span>${t}</span>`).join('');
      detailModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  });
});

detailModalClose?.addEventListener('click', () => {
  detailModal?.classList.remove('open');
  document.body.style.overflow = '';
});

detailModal?.addEventListener('click', (e) => {
  if (e.target === detailModal) {
    detailModal.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ==========================================
// 7. REEL CARDS HOVER & CLICK POPUP PLAYER (FIXED)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const reelVideoModal = document.getElementById('reelVideoModal');
  const videoModalClose = document.getElementById('videoModalClose');
  const popupVideoPlayer = document.getElementById('popupVideoPlayer');

  function closeVideoModal() {
    if (reelVideoModal && popupVideoPlayer) {
      reelVideoModal.classList.remove('open');
      popupVideoPlayer.pause();
      popupVideoPlayer.src = '';
      document.body.style.overflow = '';
    }
  }

  // 1. Reel card hover & click setup
  document.querySelectorAll('.reel-card').forEach(card => {
    const videoSrc = card.getAttribute('data-video-src');
    
    // Hover preview setup
    if (videoSrc) {
      let previewVid = card.querySelector('.preview-video');
      if (!previewVid) {
        previewVid = document.createElement('video');
        previewVid.src = videoSrc;
        previewVid.muted = true;
        previewVid.loop = true;
        previewVid.playsInline = true;
        previewVid.className = 'preview-video';
        card.appendChild(previewVid);
      }

      card.addEventListener('mouseenter', () => {
        previewVid.play().catch(() => {});
      });

      card.addEventListener('mouseleave', () => {
        previewVid.pause();
        previewVid.currentTime = 0;
      });
    }

    // Click to open video modal
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const currentVideoSrc = card.getAttribute('data-video-src');
      if (!currentVideoSrc) return;

      if (reelVideoModal && popupVideoPlayer) {
        popupVideoPlayer.src = currentVideoSrc;
        reelVideoModal.classList.add('open');
        document.body.style.overflow = 'hidden';
        popupVideoPlayer.play().catch(err => console.log('Autoplay issue:', err));
      }
    });
  });

  // 2. Close button click event listener (Fixed)
  if (videoModalClose) {
    videoModalClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeVideoModal();
    });
  }

  // Backdrop click to close
  if (reelVideoModal) {
    reelVideoModal.addEventListener('click', (e) => {
      if (e.target === reelVideoModal) closeVideoModal();
    });
  }

  // ESC key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && reelVideoModal?.classList.contains('open')) {
      closeVideoModal();
    }
  });
});
