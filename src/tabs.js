/**
 * Phần D. Dòng ba thẻ lọc của màn hình; thẻ đang chọn đặt trong ngoặc vuông.
 * @param {Array} tasks danh sách việc
 * @param {string} current thẻ đang chọn: 'all', 'active' hoặc 'done'
 * @returns {string} ví dụ '[Tất cả (6)] · Đang làm (5) · Đã xong (1)'
 */
function renderTabs(tasks, current) {
  const normalized = typeof current === 'string' ? current.trim().toLowerCase() : 'all';
  const activeTab = (normalized === 'active' || normalized === 'done') ? normalized : 'all';

  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.done === true).length;
  const activeCount = totalCount - doneCount;

  const tabs = [
    { key: 'all', text: `Tất cả (${totalCount})` },
    { key: 'active', text: `Đang làm (${activeCount})` },
    { key: 'done', text: `Đã xong (${doneCount})` },
  ];

  return tabs
    .map((tab) => (tab.key === activeTab ? `[${tab.text}]` : tab.text))
    .join(' · ');
}
