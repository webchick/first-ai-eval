/**
 * A deliberately small, deterministic scorer for these two examples.
 * It checks JSON structure, recognizable task wording, owner, and deadline.
 * It is NOT a general semantic judge: always inspect the actual outputs.
 */
function normalized(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
}

function result(passed, reason) {
  return { pass: passed, score: passed ? 1 : 0, reason };
}

module.exports = (output, context) => {
  const expected = typeof context.vars.expected === 'string'
    ? JSON.parse(context.vars.expected)
    : context.vars.expected;
  let actual;
  try {
    actual = typeof output === 'string' ? JSON.parse(output) : output;
  } catch {
    return result(false, 'The output was not valid JSON.');
  }
  if (!Array.isArray(expected) || expected.length === 0) {
    throw new Error('The test case must supply a nonempty expected array.');
  }
  if (!Array.isArray(actual) || actual.length !== expected.length) {
    return result(false, 'Expected exactly ' + expected.length + ' action items; got ' +
      (Array.isArray(actual) ? actual.length : 'a non-array output') + '.');
  }

  for (const item of actual) {
    if (!item || typeof item !== 'object' ||
        Object.keys(item).sort().join(',') !== 'deadline,owner,task' ||
        typeof item.task !== 'string' || !item.task.trim() ||
        (item.owner !== null && typeof item.owner !== 'string') ||
        (item.deadline !== null && typeof item.deadline !== 'string')) {
      return result(false, 'Each item must have exactly task, owner, and deadline in the requested format.');
    }
  }

  const used = new Set();
  for (const wanted of expected) {
    const index = actual.findIndex((item, i) =>
      !used.has(i) &&
      wanted.taskPatterns.every(pattern => new RegExp(pattern, 'i').test(item.task)) &&
      normalized(item.owner) === normalized(wanted.owner) &&
      normalized(item.deadline) === normalized(wanted.deadline)
    );
    if (index === -1) {
      return result(false, 'Missing or incorrect task, owner, or deadline for: ' + wanted.label + '.');
    }
    used.add(index);
  }

  return result(true, 'All expected action items, owners, and deadlines are present; no extra items.');
};
