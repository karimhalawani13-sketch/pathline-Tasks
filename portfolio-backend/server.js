const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

function createApp({ dataDir = path.join(__dirname, 'data'), adminKey = process.env.ADMIN_KEY } = {}) {
  const app = express();
  const file = name => path.join(dataDir, name);

  async function read(name) {
    try { return JSON.parse(await fs.readFile(file(name), 'utf8')); }
    catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  }
  // Writes run one at a time and replace the file atomically, so no data is lost.
  let queue = Promise.resolve();
  function append(name, item) {
    const job = queue.then(async () => {
      const list = await read(name);
      list.push(item);
      await fs.writeFile(file(name + '.tmp'), JSON.stringify(list, null, 2));
      await fs.rename(file(name + '.tmp'), file(name));
    });
    queue = job.catch(() => {});
    return job;
  }

  const text = v => (typeof v === 'string' ? v.trim() : '');
  const isUrl = v => !v || /^https?:\/\/\S+$/i.test(v);
  const hash = v => crypto.createHash('sha256').update(v).digest();
  function admin(req, res, next) {
    if (adminKey && crypto.timingSafeEqual(hash(req.get('x-api-key') || ''), hash(adminKey))) return next();
    res.status(401).json({ error: 'Unauthorized' });
  }

  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/api/projects', async (req, res, next) => {
    try { res.json(await read('projects.json')); } catch (e) { next(e); }
  });
  app.get('/api/projects/:id', async (req, res, next) => {
    try {
      const project = (await read('projects.json')).find(p => p.id === req.params.id);
      project ? res.json(project) : res.status(404).json({ error: 'Project not found' });
    } catch (e) { next(e); }
  });
  app.post('/api/projects', admin, async (req, res, next) => {
    const b = req.body || {};
    const project = {
      id: crypto.randomUUID(),
      title: text(b.title), summary: text(b.summary), details: text(b.details),
      tags: Array.isArray(b.tags) ? b.tags.map(text).filter(Boolean) : [],
      link: text(b.link)
    };
    if (!project.title || !project.summary || !isUrl(project.link))
      return res.status(400).json({ error: 'title and summary are required; link must be http(s)' });
    try { await append('projects.json', project); res.status(201).json(project); } catch (e) { next(e); }
  });

  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, message: { error: 'Too many messages. Try again in 15 minutes.' } });
  app.post('/api/contact', limiter, async (req, res, next) => {
    const b = req.body || {};
    if (b.website) return res.status(201).json({ ok: true }); // honeypot: drop bots silently
    const name = text(b.name), email = text(b.email), message = text(b.message);
    const errors = {};
    if (name.length < 2 || name.length > 80) errors.name = 'Enter a name of 2 to 80 characters.';
    if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
    if (message.length < 10 || message.length > 2000) errors.message = 'Write 10 to 2000 characters.';
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    try {
      await append('messages.json', { id: crypto.randomUUID(), name, email, message, createdAt: new Date().toISOString() });
      res.status(201).json({ ok: true });
    } catch (e) { next(e); }
  });
  app.get('/api/messages', admin, async (req, res, next) => {
    try { res.json(await read('messages.json')); } catch (e) { next(e); }
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Server error' : 'Invalid request' });
  });
  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => console.log(`http://localhost:${port}`));
}
module.exports = createApp;
