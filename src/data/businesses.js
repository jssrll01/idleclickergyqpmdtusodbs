export const MAX_LEVEL = 2000;
export const MILESTONE_LEVELS = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

const B = (id, name, icon, desc, unlockCost, baseCost, growth, baseIncome, cycle) => ({
  id, name, icon, desc, unlockCost, baseCost, growth, baseIncome, cycle,
});

export const BUSINESSES = [
  B('lemonade', 'Lemonade Stand', 'CupSoda', 'A cold drink on a hot day.', 0, 4, 1.07, 0.35, 1.5),
  B('coffee', 'Coffee Cart', 'Coffee', 'Fresh brews for the morning rush.', 50, 60, 1.08, 2, 3),
  B('bakery', 'Bakery', 'Cookie', 'Warm bread and pastries daily.', 600, 720, 1.09, 12, 6),
  B('restaurant', 'Restaurant', 'UtensilsCrossed', 'A full dining room every evening.', 7200, 8640, 1.1, 70, 12),
  B('retail', 'Retail Store', 'ShoppingBag', 'Shelves stocked with everyday goods.', 86400, 103680, 1.11, 420, 24),
  B('tech', 'Tech Startup', 'Rocket', 'Software that scales without limits.', 1.04e6, 1.24e6, 1.12, 2500, 48),
  B('logistics', 'Logistics Co.', 'Truck', 'Freight moving across the continent.', 1.24e7, 1.49e7, 1.13, 15000, 96),
  B('realestate', 'Real Estate', 'Building', 'Properties that pay rent forever.', 1.49e8, 1.79e8, 1.13, 90000, 192),
  B('bank', 'Private Bank', 'Landmark', 'Capital that compounds around the clock.', 1.79e9, 2.15e9, 1.14, 550000, 384),
  B('global', 'Global Corporation', 'Globe', 'A worldwide business empire.', 2.15e10, 2.58e10, 1.15, 3.3e6, 768),
];

export const BUSINESS_MAP = Object.fromEntries(BUSINESSES.map((b) => [b.id, b]));
