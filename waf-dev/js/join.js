const JOIN_URL = ''; // e.g. 'https://your-backend.example.com/api/members/join'

const joinForm = document.getElementById('join-form');
if (joinForm) {
  const status = joinForm.querySelector('.status');
  const preview = document.getElementById('preview');
  const submitBtn = joinForm.querySelector('button[type=submit]');
  let photoBlob = null;
  let photoUrl = '';
  const show = (msg, cls) => { status.textContent = msg; status.className = 'status ' + cls; };

  // Crop to 7:9 (passport shape, face kept near the top) and shrink to a small JPEG
  const cropPhoto = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const W = 560, H = 720;
      let cw = img.naturalWidth, ch = img.naturalHeight;
      if (cw / ch > W / H) cw = Math.round(ch * W / H); else ch = Math.round(cw * H / W);
      const sx = Math.round((img.naturalWidth - cw) / 2);
      const sy = Math.round((img.naturalHeight - ch) * 0.2);
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      c.getContext('2d').drawImage(img, sx, sy, cw, ch, 0, 0, W, H);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process the photo.'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a readable JPG, PNG or WebP image.')); };
    img.src = url;
  });

  const render = () => {
    const v = Object.fromEntries(new FormData(joinForm));
    preview.replaceChildren(window.wafCard({
      name: v.name.trim() || 'Your name', role: v.role.trim(), bio: v.bio.trim(),
      github: v.github, linkedin: v.linkedin, photo: photoUrl,
    }));
  };
  joinForm.addEventListener('input', (e) => { if (e.target.type !== 'file') render(); });

  joinForm.elements.photo.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    photoBlob = null;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = '';
    show('', '');
    if (file) {
      try {
        if (file.size > 15 * 1024 * 1024) throw new Error('That photo is over 15 MB. Choose a smaller one.');
        photoBlob = await cropPhoto(file);
        photoUrl = URL.createObjectURL(photoBlob);
      } catch (err) {
        e.target.value = '';
        show(err.message, 'err');
      }
    }
    render();
  });

  joinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!photoBlob) return show('Choose a photo first.', 'err');
    const fd = new FormData(joinForm);
    fd.set('photo', photoBlob, 'photo.jpg'); // the cropped version replaces the original
    submitBtn.disabled = true;
    show('Sending...', '');
    try {
      if (!JOIN_URL) {
        await new Promise((r) => setTimeout(r, 600));
        console.log('Prototype mode, nothing sent:', Object.fromEntries(fd));
        return show('Submissions are not open yet. Please check back soon.', 'ok');
      }
      const res = await fetch(JOIN_URL, { method: 'POST', body: fd });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || 'Server error');
      joinForm.reset();
      photoBlob = null;
      photoUrl = '';
      render();
      show('Thank you! An admin will review your details before they appear on the About page.', 'ok');
    } catch (err) {
      show('Could not submit: ' + err.message + '. Try again in a moment.', 'err');
    } finally {
      submitBtn.disabled = false;
    }
  });
  render();
}