'use strict';

const STATUSES = ['todo', 'in-progress', 'done'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Fields that must be present in POST and PUT (PATCH only checks fields it receives).
const REQUIRED_FIELDS = ['title'];

function isRealDate(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// Each rule returns an error message, or null when the value is valid.
const RULES = {
  title(value) {
    if (typeof value !== 'string') return 'title must be a string';
    if (value.length < 1 || value.length > 100) return 'title must be 1-100 characters long';
    return null;
  },
  description(value) {
    return typeof value === 'string' ? null : 'description must be a string';
  },
  status(value) {
    return STATUSES.includes(value) ? null : `status must be one of: ${STATUSES.join(', ')}`;
  },
  dueDate(value) {
    if (typeof value !== 'string' || !isRealDate(value)) {
      return 'dueDate must be a valid date in YYYY-MM-DD format';
    }
    return null;
  },
};

// Returns every problem found plus a clean object that contains only known, valid fields.
function validateTask(body, { partial }) {
  const errors = [];
  const value = {};

  for (const field of Object.keys(RULES)) {
    if (!Object.hasOwn(body, field)) {
      if (!partial && REQUIRED_FIELDS.includes(field)) errors.push(`${field} is required`);
      continue;
    }
    const error = RULES[field](body[field]);
    if (error) errors.push(error);
    else value[field] = body[field];
  }

  return { errors, value };
}

module.exports = { validateTask };
