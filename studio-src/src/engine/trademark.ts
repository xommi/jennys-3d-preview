const BLOCKED_BRANDS = [
  'disney', 'mickey', 'minnie', 'marvel', 'avengers', 'spiderman', 'spider-man', 'batman',
  'superman', 'star wars', 'starwars', 'darth vader', 'yoda', 'grogu', 'pokemon', 'pokémon',
  'pikachu', 'nintendo', 'mario', 'luigi', 'zelda', 'kirby', 'harry potter', 'hogwarts',
  'hello kitty', 'sanrio', 'kuromi', 'barbie', 'lego', 'playmobil', 'paw patrol', 'peppa',
  'frozen', 'eiskönigin', 'elsa', 'stitch', 'minions', 'minecraft', 'fortnite', 'roblox',
  'nike', 'adidas', 'puma', 'gucci', 'prada', 'louis vuitton', 'chanel', 'dior', 'versace',
  'balenciaga', 'rolex', 'hermes', 'hermès', 'apple', 'iphone', 'mercedes', 'bmw', 'audi',
  'porsche', 'ferrari', 'lamborghini', 'volkswagen', 'tesla', 'coca cola', 'coca-cola',
  'red bull', 'starbucks', 'fc bayern', 'bvb', 'dortmund', 'fifa', 'uefa', 'formula 1',
  'haribo', 'nutella', 'bambu lab', 'warhammer', 'one piece', 'naruto', 'dragonball',
];

export function findBlockedBrand(input: string): string | null {
  const norm = (input || '').toLowerCase().replace(/[_.\-+/]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!norm) return null;
  for (const brand of BLOCKED_BRANDS) {
    const escaped = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^a-z0-9äöüß])${escaped}([^a-z0-9äöüß]|$)`, 'i');
    if (re.test(norm)) return brand.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return null;
}
