const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const navLinks = document.querySelectorAll('.nav-link');
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const modal = document.getElementById('projectModal');
const modalMedia = document.getElementById('modalMedia');
const modalTitle = document.getElementById('modalTitle');
const modalCategory = document.getElementById('modalCategory');
const modalDescription = document.getElementById('modalDescription');
const modalClose = document.querySelector('.modal-close');

document.getElementById('year').textContent = new Date().getFullYear();

// Mobile navigation
menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
navLinks.forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// Project category filters
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    projectCards.forEach(card => {
      const visible = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !visible);
    });
  });
});

// Apply the selected category on first load.
const initialFilter = document.querySelector('.filter-btn.active')?.dataset.filter;
projectCards.forEach(card => {
  const visible = initialFilter === 'all' || card.dataset.category === initialFilter;
  card.classList.toggle('hidden', !visible);
});

// Project preview modal — supports images and local MP4 video files.
function openProject(card) {
  const image = card.querySelector('.project-visual img');
  const videoPath = card.dataset.video;
  modalMedia.replaceChildren();

  if (card.dataset.media === 'video' && videoPath) {
    const video = document.createElement('video');
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('controlsList', 'nodownload');

    const source = document.createElement('source');
    source.src = videoPath;
    source.type = 'video/mp4';
    video.appendChild(source);

    video.addEventListener('error', () => {
      const message = document.createElement('p');
      message.className = 'empty-preview';
      message.textContent = 'This video could not be loaded. Check that the MP4 file is in the assets folder and that the filename matches.';
      modalMedia.replaceChildren(message);
    });

    modalMedia.appendChild(video);
    video.load();
    const playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        // Autoplay may be blocked; the visible player controls remain available.
      });
    }
  } else if (image && image.getAttribute('src')) {
    const preview = document.createElement('img');
    preview.src = image.getAttribute('src');
    preview.alt = image.alt || card.dataset.title;
    preview.onerror = () => {
      const message = document.createElement('p');
      message.className = 'empty-preview';
      message.textContent = 'Image not found. Check the image path in index.html.';
      modalMedia.replaceChildren(message);
    };
    modalMedia.appendChild(preview);
  } else {
    const message = document.createElement('p');
    message.className = 'empty-preview';
    message.textContent = 'Add your project resource in index.html.';
    modalMedia.appendChild(message);
  }

  modalTitle.textContent = card.dataset.title || 'Selected project';
  modalCategory.textContent = (card.querySelector('.project-info p')?.textContent || 'PROJECT').trim();
  modalDescription.textContent = card.dataset.description || '';
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
document.querySelectorAll('.project-open').forEach(button => {
  button.addEventListener('click', () => openProject(button.closest('.project-card')));
});
function closeModal() {
  const activeVideo = modalMedia.querySelector('video');
  if (activeVideo) {
    activeVideo.pause();
    activeVideo.removeAttribute('src');
    activeVideo.querySelectorAll('source').forEach(source => source.removeAttribute('src'));
    activeVideo.load();
  }
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  modalMedia.replaceChildren();
  document.body.style.overflow = '';
}
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });

// Reveal-on-scroll animation
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

// Subtle pointer glow on desktop
const glow = document.querySelector('.cursor-glow');
if (glow && window.matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', event => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

// Active navigation link based on visible section
const sections = document.querySelectorAll('main section[id]');
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    }
  });
}, { rootMargin: '-35% 0px -55% 0px' });
sections.forEach(section => sectionObserver.observe(section));

// Accessible light / dark theme switcher; dark is the default.
const themeToggle = document.querySelector('.theme-toggle');
const rootElement = document.documentElement;
// Always start in dark mode when the portfolio is opened.
// The visitor can switch to light mode with the theme toggle.
const initialTheme = 'dark';
rootElement.dataset.theme = initialTheme;
if (themeToggle) {
  const updateThemeButton = theme => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    themeToggle.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
    themeToggle.setAttribute('title', `Switch to ${nextTheme} theme`);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', theme === 'light' ? '#f5f6fa' : '#08090d');
  };
  updateThemeButton(initialTheme);
  themeToggle.addEventListener('click', () => {
    const nextTheme = rootElement.dataset.theme === 'dark' ? 'light' : 'dark';
    rootElement.dataset.theme = nextTheme;
    updateThemeButton(nextTheme);
  });
}

// Contact form: submit in the background and keep visitors on this page.
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const formStatus = document.getElementById('formStatus');
  const formSubmitButton = contactForm.querySelector('.form-submit');
  const originalButtonContent = formSubmitButton ? formSubmitButton.innerHTML : '';

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (formSubmitButton) {
      formSubmitButton.disabled = true;
      formSubmitButton.textContent = 'Sending...';
    }

    if (formStatus) {
      formStatus.textContent = '';
      formStatus.classList.remove('success', 'error');
    }

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      });

      let result = {};
      try {
        result = await response.json();
      } catch (_) {
        throw new Error('The form service returned an unexpected response.');
      }

      const submissionSucceeded = response.ok &&
        (result.success === true || result.success === 'true');

      if (!submissionSucceeded) {
        throw new Error(result.message || 'Your message could not be sent. Please try again.');
      }

      contactForm.reset();
      if (formStatus) {
        formStatus.textContent = '✓ Form submitted successfully! Thank you for contacting me. Benedict will contact you soon.';
        formStatus.classList.add('success');
      }
    } catch (error) {
      if (formStatus) {
        formStatus.textContent = error.message || 'Something went wrong. Please try again.';
        formStatus.classList.add('error');
      }
    } finally {
      if (formSubmitButton) {
        formSubmitButton.disabled = false;
        formSubmitButton.innerHTML = originalButtonContent;
      }
    }
  });
}
