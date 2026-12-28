const test = require('node:test');
const assert = require('node:assert/strict');
const score = require('./check-actions.js');

const context = { vars: { expected: [
  { label: 'onboarding checklist', taskPatterns: ['onboard', 'checklist'], owner: 'Priya', deadline: 'Thursday' },
  { label: 'room booking', taskPatterns: ['room', 'book|reserv'], owner: null, deadline: null }
] } };
const good = [
  { task: 'Send the revised onboarding checklist', owner: 'Priya', deadline: 'Thursday' },
  { task: 'Confirm room booking', owner: null, deadline: null }
];

test('accepts the expected result', () => assert.equal(score(JSON.stringify(good), context).pass, true));
test('accepts a different ordering and a common alternative phrase', () => {
  const items = [{ ...good[1], task: 'Confirm the room reservation' }, good[0]];
  assert.equal(score(JSON.stringify(items), context).pass, true);
});
test('rejects invalid JSON', () => assert.equal(score('Not JSON', context).pass, false));
test('rejects an omitted task', () => assert.equal(score(JSON.stringify(good.slice(0, 1)), context).pass, false));
test('rejects an invented extra task', () => {
  assert.equal(score(JSON.stringify([...good, { task: 'Send survey', owner: 'Morgan', deadline: 'Friday' }]), context).pass, false);
});
test('rejects an invented owner', () => {
  assert.equal(score(JSON.stringify([good[0], { ...good[1], owner: 'Alex' }]), context).pass, false);
});
test('rejects an invented deadline', () => {
  assert.equal(score(JSON.stringify([good[0], { ...good[1], deadline: 'June 19' }]), context).pass, false);
});
test('rejects an incorrect task even at correct item count', () => {
  assert.equal(score(JSON.stringify([good[0], { ...good[1], task: 'Send survey' }]), context).pass, false);
});
test('rejects extra fields', () => {
  assert.equal(score(JSON.stringify([good[0], { ...good[1], status: 'completed' }]), context).pass, false);
});
