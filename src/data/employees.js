export const MAX_STAFF = 24;
export const MAX_EMP_LEVEL = 25;

export const ROLES = [
  { id: 'manager', name: 'Manager', icon: 'Briefcase', scope: 'business', hireBase: 1000, hireGrowth: 2.6, trainBase: 500, desc: 'Automatically levels up the assigned business and adds 3% income per level.' },
  { id: 'accountant', name: 'Accountant', icon: 'Calculator', scope: 'business', hireBase: 5000, hireGrowth: 2.6, trainBase: 2500, desc: 'Cuts the assigned business purchase cost by 2% per level.' },
  { id: 'marketer', name: 'Marketer', icon: 'Megaphone', scope: 'business', hireBase: 20000, hireGrowth: 2.6, trainBase: 10000, desc: 'Adds 10% income to the assigned business per level.' },
  { id: 'engineer', name: 'Engineer', icon: 'Cpu', scope: 'global', hireBase: 100000, hireGrowth: 2.6, trainBase: 50000, desc: 'Adds 1% income to every business per level.' },
  { id: 'trainer', name: 'Trainer', icon: 'GraduationCap', scope: 'global', hireBase: 500000, hireGrowth: 2.6, trainBase: 250000, desc: 'Cuts staff training costs by 3% per level.' },
];

export const ROLE_MAP = Object.fromEntries(ROLES.map((r) => [r.id, r]));
export const EFFECT_PER_LEVEL = { manager: 0.03, accountant: 0.02, marketer: 0.1, engineer: 0.01, trainer: 0.03 };

export const FIRST_NAMES = ['Ava', 'Liam', 'Noah', 'Mia', 'Ethan', 'Zoe', 'Lucas', 'Nina', 'Owen', 'Ivy', 'Leo', 'Maya', 'Finn', 'Ruby', 'Jack', 'Lena', 'Theo', 'Cora', 'Hugo', 'Nora', 'Eli', 'Tess', 'Ravi', 'Yuki'];
