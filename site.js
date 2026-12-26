const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

document.querySelectorAll('[data-gallery-toggle]').forEach(button => {
  const grid = document.getElementById(button.getAttribute('aria-controls'));
  const extraProjects = [...grid.querySelectorAll('.work-card.extra')];
  extraProjects.forEach(card => { card.hidden = true; });
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(expanded));
    extraProjects.forEach(card => { card.hidden = !expanded; });
    button.innerHTML = expanded ? 'Show fewer projects <span aria-hidden="true">↑</span>' : 'View all projects <span aria-hidden="true">↓</span>';
    if (!expanded) button.closest('.work-category').scrollIntoView({behavior: 'smooth'});
  });
});

const dialog = document.querySelector('#video-dialog');
const player = document.querySelector('#player');
document.querySelectorAll('.video-link').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    document.querySelector('#video-title').textContent = link.getAttribute('aria-label').replace(/^Play /, '');
    const frame = document.createElement('iframe');
    frame.title = 'YouTube project video';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(link.dataset.video) + '?autoplay=1&rel=0';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    player.replaceChildren(frame);
    dialog.showModal();
  });
});
document.querySelector('#close-video').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => player.replaceChildren());

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, {
      method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'}
    });
    if (!response.ok) throw new Error('Unable to send');
    form.reset();
    status.textContent = 'Thanks! Your inquiry has been sent.';
  } catch {
    status.textContent = 'Your inquiry could not be sent. Please try again or email bundlehead.art@gmail.com.';
  } finally {
    button.disabled = false;
  }
});

// Animate native FAQ disclosures, including rapid repeated clicks.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.faq-list details').forEach(item => {
  const summary = item.querySelector('summary');
  const content = item.querySelector('.faq-content');
  if (!content) return;
  let animation = null;
  let expanding = false;

  summary.addEventListener('click', event => {
    event.preventDefault();
    const shouldOpen = animation ? !expanding : !item.open;
    const startHeight = item.open ? content.getBoundingClientRect().height : 0;
    if (animation) {
      animation.cancel();
      animation = null;
    }
    expanding = shouldOpen;
    item.classList.toggle('is-closing', !shouldOpen);
    if (shouldOpen) item.open = true;

    if (reducedMotion.matches || typeof content.animate !== 'function') {
      item.open = shouldOpen;
      item.classList.remove('is-closing');
      return;
    }

    const endHeight = shouldOpen ? content.scrollHeight : 0;
    const current = content.animate(
      [{height: startHeight + 'px', opacity: startHeight ? 1 : 0},
       {height: endHeight + 'px', opacity: shouldOpen ? 1 : 0}],
      {duration: 260, easing: 'cubic-bezier(.22,.68,.25,1)', fill: 'both'}
    );
    animation = current;
    current.finished.then(() => {
      if (animation !== current) return;
      item.open = shouldOpen;
      animation = null;
      item.classList.remove('is-closing');
      current.cancel();
    }).catch(() => {});
  });
});

