const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');

const source = fs.readFileSync('studio/static/app.js', 'utf8');
const start = source.indexOf('  async function deleteDirectorSession(');
const end = source.indexOf('  async function newDirectorSession(', start);
assert.ok(start >= 0 && end > start, 'Director session deletion helper should exist');
const helper = source.slice(start, end);

function fixture(response) {
  const requests = [];
  const context = {
    requests,
    fetch: async (url, options) => {
      requests.push({url, options});
      return response;
    },
    errDetail: (data) => data.detail || 'Request failed',
  };
  vm.createContext(context);
  vm.runInContext(`${helper}\nthis.deleteDirectorSession = deleteDirectorSession;`, context);
  return context;
}

test('closing a missing Director session is idempotent', async () => {
  const context = fixture({ok: false, status: 404, json: async () => ({detail: 'No session'})});
  await context.deleteDirectorSession('session/id');
  assert.equal(context.requests[0].url, '/api/director/session/session%2Fid');
});

test('Director session deletion reports server failures', async () => {
  const context = fixture({ok: false, status: 503, json: async () => ({detail: 'Storage unavailable'})});
  await assert.rejects(context.deleteDirectorSession('session'), /Storage unavailable/);
});
