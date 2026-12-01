const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
if (menu && navigation) {
  const close = () => { menu.setAttribute('aria-expanded', 'false'); navigation.classList.remove('open'); };
  menu.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(expanded));
    navigation.classList.toggle('open', expanded);
  });
  navigation.addEventListener('click', event => { if (event.target.closest('a')) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { close(); menu.focus(); } });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) close(); });
}
const sky = document.querySelector('.sky');
if (sky) {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 46; i++) {
    const star = document.createElement('i');
    star.className = 'star';
    star.style.left = ((i * 37.13 + 7) % 100) + '%';
    star.style.top = ((i * 23.73 + 4) % 100) + '%';
    star.style.animationDelay = -(i % 12) + 's';
    star.style.animationDuration = (8 + i % 9) + 's';
    fragment.append(star);
  }
  sky.append(fragment);
}

const mobileNavigation = window.matchMedia('(max-width: 640px)');
if (menu && navigation) {
  const updateNavigation = () => {
    navigation.inert = mobileNavigation.matches && menu.getAttribute('aria-expanded') !== 'true';
  };
  menu.addEventListener('click', updateNavigation);
  navigation.addEventListener('click', updateNavigation);
  document.addEventListener('keydown', updateNavigation);
  document.addEventListener('click', updateNavigation);
  mobileNavigation.addEventListener('change', () => {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
    updateNavigation();
  });
  updateNavigation();
}

for (const button of document.querySelectorAll('[data-copy-email]')) {
  let timeout;
  button.addEventListener('click', async () => {
    const status = button.parentElement.querySelector('.copy-status');
    clearTimeout(timeout);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(button.dataset.copyEmail);
      } else {
        const field = document.createElement('textarea');
        field.value = button.dataset.copyEmail;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        try {
          field.select();
          if (!document.execCommand('copy')) throw new Error('Copy unavailable');
        } finally {
          field.remove();
          button.focus({ preventScroll: true });
        }
      }
      status.textContent = 'Адрес скопирован';
    } catch {
      status.textContent = 'Не удалось скопировать. Выделите адрес вручную.';
    }
    timeout = setTimeout(() => { status.textContent = ''; }, 4000);
  });
}

const mediaBase = new URL('.', document.currentScript.src);
function assetUrl(path) {
  const url = new URL(path, mediaBase);
  return url.origin === location.origin ? url.href : null;
}
for (const image of document.querySelectorAll('[data-app-icon]')) {
  const path = window.lunoriaAppMedia?.[image.dataset.appIcon]?.icon;
  const url = path && assetUrl(path);
  if (url) {
    image.addEventListener('error', () => { image.hidden = true; }, { once: true });
    image.src = url;
    image.hidden = false;
  }
}
for (const gallery of document.querySelectorAll('[data-gallery]')) {
  const screenshots = window.lunoriaAppMedia?.[gallery.dataset.gallery]?.screenshots || [];
  if (!screenshots.length) continue;
  const list = gallery.querySelector('.screenshot-list');
  let viewer;
  const showImage = (image, label) => {
    if (!viewer) {
      viewer = document.createElement('dialog');
      viewer.className = 'image-viewer';
      viewer.setAttribute('aria-label', 'Просмотр скриншота');
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'viewer-close';
      close.textContent = 'Закрыть';
      close.addEventListener('click', () => viewer.close());
      viewer.append(close, document.createElement('img'), document.createElement('p'));
      viewer.querySelector('p').className = 'viewer-caption';
      viewer.addEventListener('click', event => {
        if (event.target !== viewer) return;
        const bounds = viewer.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
      });
      document.body.append(viewer);
    }
    viewer.querySelector('img').src = image;
    viewer.querySelector('img').alt = label;
    viewer.querySelector('p').textContent = label;
    viewer.showModal();
  };
  for (const item of screenshots) {
    const url = assetUrl(item.src);
    if (!url) continue;
    const link = document.createElement('a');
    link.className = 'screenshot-link';
    link.href = url;
    link.setAttribute('aria-label', 'Увеличить: ' + item.alt);
    const image = document.createElement('img');
    image.src = url;
    image.alt = item.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    link.append(image);
    link.addEventListener('click', event => {
      event.preventDefault();
      showImage(url, item.alt);
    });
    list.append(link);
  }
  gallery.hidden = !list.children.length;
}
