export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const STATUSES = ['To Do', 'In Progress', 'Completed'];
export const KANBAN_COLUMNS = ['Backlog', 'In Progress', 'Review', 'Completed'];

export const DEFAULT_CATEGORIES = [
  'General',
  'Engineering',
  'Design Systems',
  'Product',
  'Operations',
  'Research',
];

export const PRIORITY_META = {
  Critical: {
    label: 'Critical',
    badgeClass: 'bg-[#F5A4D4]/30 text-[#FFE0E9] border-[#F5A4D4]/60',
    dotColor: '#F5A4D4',
  },
  High: {
    label: 'High',
    badgeClass: 'bg-[#FFB7A3]/30 text-[#FFE0E9] border-[#FFB7A3]/60',
    dotColor: '#FFB7A3',
  },
  Medium: {
    label: 'Medium',
    badgeClass: 'bg-[#D9B8FF]/25 text-[#FFFFFF] border-[#D9B8FF]/50',
    dotColor: '#D9B8FF',
  },
  Low: {
    label: 'Low',
    badgeClass: 'bg-white/15 text-[#D9B8FF] border-white/30',
    dotColor: '#FFFFFF',
  },
};

export const STATUS_META = {
  'To Do': {
    label: 'To Do',
    badgeClass: 'bg-[#D9B8FF]/20 text-[#FFE0E9] border-[#D9B8FF]/45',
  },
  'In Progress': {
    label: 'In Progress',
    badgeClass: 'bg-[#9748F5]/35 text-white border-[#D9B8FF]/60',
  },
  Completed: {
    label: 'Completed',
    badgeClass: 'bg-[#6735D8]/45 text-[#FFE0E9] border-[#F5A4D4]/55',
  },
};

const CATEGORY_SWATCHES = [
  'bg-[#D9B8FF]/25 text-white border-[#D9B8FF]/45',
  'bg-[#F5A4D4]/25 text-[#FFE0E9] border-[#F5A4D4]/45',
  'bg-[#FFB7A3]/25 text-[#FFE0E9] border-[#FFB7A3]/45',
  'bg-[#9748F5]/30 text-white border-[#D9B8FF]/50',
];

export function getCategoryStyle(category = 'General') {
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_SWATCHES[Math.abs(hash) % CATEGORY_SWATCHES.length];
}
