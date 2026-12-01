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
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { close(); menu.focus(); } });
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
