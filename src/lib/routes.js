export const ROUTES = [
  { path: '/', file: 'Dashboard', label: 'Home', icon: 'LayoutDashboard', nav: true },
  { path: '/businesses', file: 'Businesses', label: 'Business', icon: 'Store', nav: true },
  { path: '/upgrades', file: 'Upgrades', label: 'Upgrades', icon: 'TrendingUp', nav: true },
  { path: '/employees', file: 'Employees', label: 'Staff', icon: 'Users', nav: true },
  { path: '/more', file: 'More', label: 'More', icon: 'Menu', nav: true },
  { path: '/statistics', file: 'Statistics', label: 'Statistics', icon: 'BarChart3' },
  { path: '/achievements', file: 'Achievements', label: 'Achievements', icon: 'Trophy' },
  { path: '/milestones', file: 'Milestones', label: 'Milestones', icon: 'Target' },
  { path: '/daily', file: 'DailyBonus', label: 'Daily Bonus', icon: 'CalendarCheck' },
  { path: '/reinvest', file: 'Reinvest', label: 'Reinvest', icon: 'Repeat' },
  { path: '/settings', file: 'Settings', label: 'Settings', icon: 'Settings' },
  { path: '/about', file: 'About', label: 'About', icon: 'Info' },
];

export const NAV_ITEMS = ROUTES.filter((r) => r.nav);
