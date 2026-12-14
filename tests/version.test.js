'use strict';
// El botón del inicio, el historial y el instalador deben llevar el mismo número de versión.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const leer = (ruta) => fs.readFileSync(path.join(__dirname, '..', ruta), 'utf8');

test('la versión coincide en el inicio, el historial y el instalador', () => {
  const html = leer('index.html');
  const { version } = JSON.parse(leer('escritorio/package.json'));
  assert.equal(html.match(/id="ver-version"[^>]*>Versión ([\d.]+)</)[1], version);
  assert.equal(html.match(/<h3>Versión ([\d.]+) /)[1], version); // la primera entrada es la más reciente
  assert.equal(JSON.parse(leer('escritorio/package-lock.json')).version, version);
});
