// Mobile menu
const btn = document.querySelector('.menu-btn');
const list = document.querySelector('nav ul');
if (btn && list) {
  btn.addEventListener('click', () => {
    const open = list.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
}

// Footer year
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Contact form
// TODO: set this to the backend endpoint once it is live, e.g. 'https://your-backend.example.com/api/contact'
// Contract: POST JSON { name, email, message } -> { ok: true } or { ok: false, error: '...' }
const API_URL = '';

const form = document.getElementById('contact-form');
if (form) {
  const status = form.querySelector('.status');
  const send = form.querySelector('button[type=submit]');
  const show = (msg, cls) => { status.textContent = msg; status.className = 'status ' + cls; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim() || !data.message.trim() || !/^\S+@\S+\.\S+$/.test(data.email)) {
      return show('Enter your name, a valid email address and a message.', 'err');
    }
    send.disabled = true;
    show('Sending...', '');
    try {
      if (!API_URL) {
        await new Promise((r) => setTimeout(r, 600));
        console.log('Pending, message not sent:', data);
        return show('Pending: the backend is not connected yet, so this message was not sent.', 'ok');
      }
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || 'Server error');
      form.reset();
      show('Message sent. We will reply by email.', 'ok');
    } catch (err) {
      show('Could not send your message: ' + err.message + '. Try again or email us directly.', 'err');
    } finally {
      send.disabled = false;
    }
  });
}

// Team list: built from data/members.json, so adding a member never needs a code change.
// Later this can point at the backend instead (same JSON shape), e.g. 'https://your-backend.example.com/api/members'
const MEMBERS_API = ''; // approved members from the backend, e.g. 'https://your-backend.example.com/api/members'
const MEMBERS_URL = MEMBERS_API || 'data/members.json';

const team = document.getElementById('team');
{
  const note = document.getElementById('team-status');
  // "photo" can be a file name in img/members/, a path, or a full https:// link
  const photoPath = (p) => {
    p = String(p || '').trim();
    if (!p) return null;
    return /^https?:\/\//i.test(p) || p.includes('/') ? p : 'img/members/' + p;
  };
  const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : null);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const row = (label, dd) => {
    const d = el('div');
    d.append(el('dt', '', label), dd);
    return d;
  };

  const card = (m) => {
    const li = el('li', 'block');
    const photo = el('div', 'photo');
    const src = photoPath(m.photo);
    if (src) {
      const img = new Image();
      img.alt = 'Photo of ' + m.name;
      img.onerror = () => {
        console.warn('Photo not found: ' + src + ' (check the file name, capital letters and extension)');
        img.remove(); // the silhouette shows instead
      };
      img.src = src;
      photo.append(img);
    }

    const dl = el('dl');
    dl.append(row('Name', el('dd', 'name', m.name)));
    if (m.role) dl.append(row('Role', el('dd', '', m.role)));
    if (m.bio) dl.append(row('About', el('dd', '', m.bio)));
    const links = [['GitHub', m.github], ['LinkedIn', m.linkedin]].filter(([, u]) => safeUrl(u));
    if (links.length) {
      const dd = el('dd', 'links');
      links.forEach(([label, u]) => {
        const a = el('a', '', label);
        a.href = u;
        a.target = '_blank';
        a.rel = 'noopener';
        dd.append(a);
      });
      dl.append(row('Links', dd));
    }
    li.append(photo, dl);
    return li;
  };

  window.wafCard = card; // the join page reuses this for its live preview
  if (team) fetch(MEMBERS_URL)
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((members) => {
      members.filter((m) => m && m.name).forEach((m) => team.append(card(m)));
      note.remove();
    })
    .catch((err) => {
      note.textContent = 'Could not load the team list (' + err.message + '). Open the site with Live Server or from GitHub Pages, and check data/members.json for typos.';
    });
}
