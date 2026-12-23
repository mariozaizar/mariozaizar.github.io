(() => {
  const STORAGE_KEY = 'color-scheme';
  const meta = document.querySelector('meta[name="color-scheme"]');
  const toggleBtn = document.getElementById('theme-toggle');
  const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredScheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (_) {
      return null;
    }
  }

  function applyScheme(scheme) {
    if (!meta) return;
    meta.content = scheme === 'light' || scheme === 'dark' ? scheme : 'light dark';
  }

  if (toggleBtn && meta) {
    toggleBtn.addEventListener('click', () => {
      const systemScheme = darkMedia.matches ? 'dark' : 'light';
      const currentScheme = getStoredScheme() ?? systemScheme;
      const targetScheme = currentScheme === 'dark' ? 'light' : 'dark';

      if (targetScheme === systemScheme) {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
        applyScheme(null);
      } else {
        try {
          localStorage.setItem(STORAGE_KEY, targetScheme);
        } catch (_) {}
        applyScheme(targetScheme);
      }
    });

    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY) {
        applyScheme(event.newValue);
      }
    });
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const feedbackId = btn.dataset.feedbackId;
    const copyFeedback = feedbackId ? document.getElementById(feedbackId) : null;
    let copyTimer = null;

    if (!copyFeedback) return;

    btn.addEventListener('click', async () => {
      const user = btn.dataset.user ?? '';
      const domain = btn.dataset.domain ?? '';
      const email = user && domain ? `${user}@${domain}` : '';
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        copyFeedback.textContent = 'Copied to your clipboard!';
        copyFeedback.classList.add('is-visible');
      } catch (_) {
        copyFeedback.textContent = 'Copy failed';
        copyFeedback.classList.add('is-visible');
      }

      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        copyFeedback.classList.remove('is-visible');
      }, 2000);
    });
  });
})();
