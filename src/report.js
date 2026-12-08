const { todayLocal } = require('./filters');

/** Check whether due is a valid YYYY-MM-DD calendar date string. */
function isValidDueDate(due) {
  if (typeof due !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  check.setUTCFullYear(year);
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/** Trim assignee string or fall back to 'Chưa giao' when empty/non-string. */
function normalizeAssignee(assignee) {
  if (typeof assignee === 'string') {
    const trimmed = assignee.trim();
    if (trimmed.length > 0) return trimmed;
  }
  return 'Chưa giao';
}

/**
 * Phần B. Đếm việc quá hạn của từng người phụ trách tại thời điểm now.
 * @param {Array} tasks danh sách việc
 * @param {Date} now thời điểm xem báo cáo
 * @returns {Object} số việc quá hạn theo tên người, ví dụ { Nam: 2, 'Chưa giao': 1 }
 */
function countOverdueByAssignee(tasks, now) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new Error('Thời điểm không hợp lệ');
  }
  if (!Array.isArray(tasks)) return {};

  const today = todayLocal(now);
  const counts = {};

  for (const task of tasks) {
    if (!task || task.done === true) continue;
    if (!isValidDueDate(task.due) || task.due >= today) continue;

    const assignee = normalizeAssignee(task.assignee);
    const prev = Object.prototype.hasOwnProperty.call(counts, assignee) ? counts[assignee] : 0;
    counts[assignee] = prev + 1;
  }

  return counts;
}
module.exports = { countOverdueByAssignee };
