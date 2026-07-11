const test = require('node:test');
const assert = require('node:assert/strict');

const roomRouter = require('../src/routes/rooms');

test('room route exports an Express router function', () => {
  assert.equal(typeof roomRouter, 'function');
});
