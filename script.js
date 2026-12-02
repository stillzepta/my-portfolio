const root = document.documentElement;
const themeButton = document.querySelector('#theme');
const menuButton = document.querySelector('#menu');
const navigation = document.querySelector('#navigation');
const links = [...navigation.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function setTheme(theme) {
  const light = theme === 'light';
  root.dataset.theme = light ? 'light' : 'dark';
  themeButton.textContent = light ? '☾' : '☼';
  themeButton.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
}

try {
  setTheme(localStorage.getItem('portfolio-theme'));
} catch {
  setTheme('dark');
}

themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(next);
  try {
    localStorage.setItem('portfolio-theme', next);
  } catch {
    // The theme still works when browser storage is unavailable.
  }
});

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? '×' : '☰';
}

menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  if (navigation.classList.contains('open')) {
    setMenu(false);
    const destination = document.querySelector(link.hash);
    destination.tabIndex = -1;
    destination.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
matchMedia('(max-width: 950px)').addEventListener('change', () => setMenu(false));

function updateNavigation() {
  const atBottom = Math.ceil(scrollY + innerHeight) >= root.scrollHeight;
  const active = atBottom ? sections.at(-1) : sections.findLast(section => section.getBoundingClientRect().top <= 125) ?? sections[0];
  links.forEach(link => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let frame;
function scheduleNavigationUpdate() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(updateNavigation);
}
addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
addEventListener('resize', scheduleNavigationUpdate);
updateNavigation();

const project = document.querySelector('#project-dialog');
document.querySelector('#open-project').addEventListener('click', () => project.showModal());

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const fields = [
  [form.elements.namedItem('name'), 'Enter your name.'],
  [form.elements.namedItem('email'), 'Enter a valid email address.'],
  [form.elements.namedItem('message'), 'Enter a message.'],
];

function showError(field, message) {
  document.getElementById(field.getAttribute('aria-describedby')).textContent = message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = '';
  let firstInvalid;
  fields.forEach(([field, message]) => {
    field.value = field.value.trim();
    const valid = field.checkValidity();
    showError(field, valid ? '' : message);
    if (!valid) firstInvalid ??= field;
  });
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }
  status.textContent = 'Validation passed. This demo does not send messages.';
});

form.addEventListener('input', event => {
  status.textContent = '';
  if (event.target.hasAttribute('aria-invalid') && event.target.value.trim() && event.target.validity.valid) {
    showError(event.target, '');
  }
});
