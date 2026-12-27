'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const issues = [];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function checkPng(rel, expectedWidth, expectedHeight) {
  if (!exists(rel)) {
    issues.push(`${rel}: file is missing`);
    return;
  }

  const buffer = fs.readFileSync(path.join(root, rel));
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(signature)) {
    issues.push(`${rel}: not a PNG file`);
    return;
  }

  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);

  if (width !== expectedWidth || height !== expectedHeight) {
    issues.push(`${rel}: expected ${expectedWidth}x${expectedHeight}, got ${width}x${height}`);
  }
}

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.js') return 'application/javascript; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.png') return 'image/png';

  return 'application/octet-stream';
}

function makeResponse(status, body, contentType) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { 'Content-Type': contentType },
    clone() {
      return makeResponse(status, body, contentType);
    },
    async text() {
      return body.toString('utf8');
    },
    async arrayBuffer() {
      return body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength);
    }
  };
}

async function checkOffline(lessonIds) {
  const base = 'https://example.test/';
  const cacheStores = new Map();
  let offline = false;

  function resolveKey(key) {
    const raw = typeof key === 'string' ? key : key.url;
    return new URL(raw, base).href;
  }

  async function onlineFetch(url) {
    if (offline) throw new Error('offline');

    const parsed = new URL(typeof url === 'string' ? url : url.url, base);
    const relative = decodeURIComponent(parsed.pathname).replace(/^\/+/, '') || 'index.html';
    const filePath = path.join(root, relative);

    if (!fs.existsSync(filePath)) {
      return makeResponse(404, Buffer.from('not found'), 'text/plain');
    }

    return makeResponse(200, fs.readFileSync(filePath), contentTypeFor(filePath));
  }

  class FakeRequest {
    constructor(input, init) {
      this.url = resolveKey(input);
      this.method = (init && init.method) || 'GET';
      this.mode = (init && init.mode) || 'cors';
    }
  }

  class FakeResponse {
    constructor(body, init) {
      this._body = Buffer.from(String(body), 'utf8');
      this.status = (init && init.status) || 200;
      this.ok = this.status >= 200 && this.status < 300;
    }

    async text() {
      return this._body.toString('utf8');
    }
  }

  const cachesMock = {
    async open(name) {
      if (!cacheStores.has(name)) cacheStores.set(name, new Map());
      const store = cacheStores.get(name);

      return {
        async add(request) {
          const url = resolveKey(request);
          const response = await onlineFetch(url);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          store.set(url, response);
        },
        async put(request, response) {
          store.set(resolveKey(request), response);
        },
        async match(request) {
          return store.get(resolveKey(request));
        }
      };
    },
    async keys() {
      return [...cacheStores.keys()];
    },
    async delete(name) {
      return cacheStores.delete(name);
    }
  };

  const listeners = {};

  const selfObj = {
    location: new URL(base),
    addEventListener(type, handler) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(handler);
    },
    skipWaiting: async () => {},
    clients: { claim: async () => {} }
  };

  const sandbox = {
    self: selfObj,
    caches: cachesMock,
    fetch: url => onlineFetch(url),
    Request: FakeRequest,
    Response: FakeResponse,
    URL,
    console,
    setTimeout,
    clearTimeout
  };

  vm.createContext(sandbox);
  vm.runInContext(read('service-worker.js'), sandbox, { filename: 'service-worker.js' });

  if (!listeners.install || !listeners.fetch) {
    issues.push('service-worker.js: install/fetch handlers not found');
    return;
  }

  let installPromise = null;
  listeners.install[0]({
    waitUntil(promise) {
      installPromise = promise;
    }
  });

  if (!installPromise) {
    issues.push('service-worker.js: install does not call waitUntil');
    return;
  }

  await installPromise;
  offline = true;

  async function offlineRequest(url, mode) {
    let responded = null;

    listeners.fetch[0]({
      request: {
        method: 'GET',
        url,
        mode: mode || 'cors'
      },
      respondWith(promise) {
        responded = promise;
      }
    });

    if (!responded) return null;

    try {
      return await responded;
    } catch (error) {
      return null;
    }
  }

  const indexResponse = await offlineRequest(new URL('./index.html', base).href, 'navigate');

  if (!indexResponse || indexResponse.status !== 200) {
    issues.push('offline: index.html is not served from the cache');
  } else {
    const text = await indexResponse.text();
    if (text !== read('index.html')) {
      issues.push('offline: cached index.html does not match index.html on disk');
    }
  }

  const assets = [
    'manifest.json',
    'favicon.svg',
    'apple-touch-icon.png',
    'icon-192.png',
    'icon-512.png',
    'css/style.css',
    'js/app.js',
    'js/pwa.js',
    'data/course.js'
  ];

  for (const id of lessonIds) {
    assets.push(`data/lessons/${id}.js`);
  }

  for (const asset of assets) {
    const response = await offlineRequest(new URL(`./${asset}`, base).href, 'cors');

    if (!response || !response.ok) {
      issues.push(`offline: ${asset} is not cached`);
      continue;
    }

    if (asset.endsWith('.js') || asset.endsWith('.css') || asset.endsWith('.html') || asset.endsWith('.json') || asset.endsWith('.svg')) {
      if (await response.text() !== read(asset)) {
        issues.push(`offline: cached ${asset} does not match the file on disk`);
      }
    }
  }
}

async function main() {
  checkPng('apple-touch-icon.png', 180, 180);
  checkPng('icon-192.png', 192, 192);
  checkPng('icon-512.png', 512, 512);

  let manifest = null;

  try {
    manifest = JSON.parse(read('manifest.json'));
  } catch (error) {
    issues.push('manifest.json: invalid JSON');
  }

  if (manifest) {
    const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
    const hasPngIcon = size => icons.some(icon => {
      return icon &&
        icon.type === 'image/png' &&
        icon.sizes === `${size}x${size}` &&
        typeof icon.src === 'string' &&
        icon.src.endsWith('.png');
    });

    if (!hasPngIcon(192)) issues.push('manifest.json: no PNG icon 192x192');
    if (!hasPngIcon(512)) issues.push('manifest.json: no PNG icon 512x512');
    if (manifest.display !== 'standalone') issues.push('manifest.json: display must be standalone');

    for (const icon of icons) {
      if (!icon || typeof icon.src !== 'string') continue;
      const rel = icon.src.replace(/^\.\//, '');
      if (!/^https?:/.test(icon.src) && !exists(rel)) {
        issues.push(`manifest.json: missing icon file ${rel}`);
      }
    }
  }

  const index = read('index.html');

  if (!/rel=["']apple-touch-icon["'][^>]*href=["']apple-touch-icon\.png["']/.test(index)) {
    issues.push('index.html: no apple-touch-icon link to apple-touch-icon.png');
  }
  if (!/name=["']apple-mobile-web-app-capable["']/.test(index)) {
    issues.push('index.html: no apple-mobile-web-app-capable meta');
  }
  if (!/name=["']apple-mobile-web-app-status-bar-style["']/.test(index)) {
    issues.push('index.html: no apple-mobile-web-app-status-bar-style meta');
  }
  if (!/name=["']apple-mobile-web-app-title["']/.test(index)) {
    issues.push('index.html: no apple-mobile-web-app-title meta');
  }
  if (!/name=["']theme-color["']/.test(index)) {
    issues.push('index.html: no theme-color meta');
  }

  const courseSandbox = { window: {} };
  vm.createContext(courseSandbox);
  vm.runInContext(read('data/course.js'), courseSandbox, { filename: 'data/course.js' });

  const course = courseSandbox.window.COURSE;
  const lessonIds = [];

  if (!course || !Array.isArray(course.levels)) {
    issues.push('data/course.js: COURSE not found');
  } else {
    for (const level of course.levels) {
      for (const unit of level.units) {
        for (const lesson of unit.lessons) {
          lessonIds.push(lesson.id);
        }
      }
    }
  }

  await checkOffline(lessonIds);

  if (issues.length) {
    console.error(`PWA check found ${issues.length} issue(s):`);
    issues.forEach(issue => console.error(` - ${issue}`));
    process.exit(1);
  }

  console.log(`OK: PWA icons, manifest, iOS meta and offline cache checked (${lessonIds.length} lessons).`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
