const $ = s => document.querySelector(s);
const el = (tag, content) => Object.assign(document.createElement(tag), { textContent: content || '' });

async function loadProjects() {
  try {
    const res = await fetch('/api/projects');
    if (!res.ok) throw new Error();
    const projects = await res.json();
    $('#status').textContent = projects.length ? '' : 'No projects yet.';
    for (const p of projects) {
      const item = el('details');
      item.append(el('summary', p.title), el('p', p.summary), el('p', p.details), el('p', (p.tags || []).join(', ')));
      if (/^https?:\/\//i.test(p.link)) {
        item.append(Object.assign(el('a', 'View project'), { href: p.link, target: '_blank', rel: 'noopener' }));
      }
      $('#projects').append(item);
    }
  } catch {
    $('#status').textContent = 'Projects could not load. Refresh the page to try again.';
  }
}

$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, button = form.querySelector('button'), result = $('#result');
  form.querySelectorAll('small').forEach(s => (s.textContent = ''));
  button.disabled = true;
  result.textContent = 'Sending…';
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data = await res.json();
    if (res.ok) { form.reset(); result.textContent = 'Message sent.'; }
    else {
      for (const [k, v] of Object.entries(data.errors || {})) $(`[data-for="${k}"]`).textContent = v;
      result.textContent = data.error || 'Fix the fields above and send again.';
    }
  } catch {
    result.textContent = 'Message not sent. Check your connection and try again.';
  } finally {
    button.disabled = false;
  }
});

loadProjects();
