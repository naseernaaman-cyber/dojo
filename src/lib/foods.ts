// Bibliothèque d'aliments de départ (valeurs du CLAUDE.md, fait maison = estimations à ajuster).
export type Cat = 'pd' | 'pl' | 'ff' | 'as' | 'pa' | 'ba' | 'sn' | 'bo' | 'me';
export type Food = { id: string; name: string; portion: string; kcal: number; prot: number; cat: Cat };

export const CAT: Record<Cat, string> = {
  pd: 'Petit-déj', pl: 'Plats maison', ff: 'Fast-food halal', as: 'Asiatique', pa: 'Pains, riz & pâtes',
  ba: 'Basiques', sn: 'Snacks & desserts', bo: 'Boissons', me: 'Mes plats'
};
export const GHEE = 120;

const RAW: [string, string, string, number, number, Cat][] = [
  ['pdb', 'Pain de mie grillé au beurre', '1 tranche', 110, 2.5, 'pd'], ['oeuff', 'Œuf frit (huile de tournesol)', '1 œuf', 110, 6.5, 'pd'],
  ['pdpb', 'Pain de mie + beurre de cacahuète', '1 tranche + 1 c. à s.', 160, 6, 'pd'], ['pdnu', 'Pain de mie + Nutella', '1 tranche + 1 c. à s.', 150, 3, 'pd'],
  ['qq', 'Quatre-quarts', '1 part (50 g)', 205, 2.5, 'pd'],
  ['chaim', 'Chai ½ sucre', '1 tasse', 90, 4, 'bo'], ['cafe', 'Café, 1 c. à café de sucre', '1 tasse', 25, 0, 'bo'], ['lassi', 'Lassi sucré', '1 verre (300 ml)', 250, 9, 'bo'], ['soda', 'Soda', '33 cl', 140, 0, 'bo'],
  ['daalm', 'Daal masoor', '1 bol (250 g)', 260, 14, 'pl'], ['daalc', 'Daal chana', '1 bol (250 g)', 300, 15, 'pl'], ['daalu', 'Daal mash (urad)', '1 bol (250 g)', 290, 15, 'pl'],
  ['kar', 'Karahi poulet', '1 portion (250 g)', 450, 38, 'pl'], ['karm', 'Karahi mouton', '1 portion (250 g)', 550, 32, 'pl'],
  ['salb', 'Salan de bœuf', '1 portion (250 g)', 480, 34, 'pl'], ['salp', 'Salan de poulet', '1 portion (250 g)', 380, 32, 'pl'], ['agn', 'Agneau en sauce (salan)', '1 portion (250 g)', 520, 32, 'pl'],
  ['alg', 'Aloo gosht', '1 portion (250 g)', 450, 25, 'pl'], ['kor', 'Korma poulet', '1 portion (250 g)', 500, 30, 'pl'], ['nih', 'Nihari', '1 portion (300 g)', 600, 35, 'pl'],
  ['hal', 'Haleem', '1 bol (300 g)', 450, 25, 'pl'], ['kee', 'Keema (matar)', '1 portion (200 g)', 420, 28, 'pl'], ['kof', 'Kofta curry', '1 portion (250 g)', 480, 26, 'pl'],
  ['chm', 'Chana masala', '1 bol (250 g)', 320, 13, 'pl'], ['kad', 'Kadhi pakora', '1 bol (250 g)', 300, 10, 'pl'], ['saag', 'Saag / aloo palak', '1 bol (200 g)', 200, 6, 'pl'],
  ['bhi', 'Bhindi masala', '1 bol (200 g)', 180, 4, 'pl'], ['bhu', 'Aloo bhujia', '1 portion (200 g)', 250, 4, 'pl'],
  ['tik', 'Chicken tikka', '150 g', 250, 38, 'pl'], ['seek', 'Seekh kebab', '1 pièce', 150, 11, 'pl'], ['sham', 'Shami kebab', '1 pièce', 120, 8, 'pl'], ['raita', 'Raita', '1 bol', 90, 5, 'pl'],
  ['bir', 'Biryani poulet', '1 assiette (350 g)', 650, 30, 'pa'], ['pul', 'Pulao', '1 assiette (300 g)', 520, 22, 'pa'], ['riz', 'Riz basmati cuit', '150 g', 195, 4, 'pa'],
  ['naan', 'Naan', '1 pièce', 280, 9, 'pa'], ['roti', 'Roti / chapati', '1 pièce', 110, 4, 'pa'], ['para', 'Paratha', '1 pièce', 300, 6, 'pa'], ['puri', 'Puri', '1 pièce', 140, 2, 'pa'],
  ['samo', 'Samosa', '1 pièce', 250, 5, 'sn'], ['pak', 'Pakora', '100 g', 300, 7, 'sn'], ['kheer', 'Kheer', '1 bol (150 g)', 220, 6, 'sn'], ['halw', 'Halwa suji', '100 g', 350, 4, 'sn'],
  ['gulab', 'Gulab jamun', '1 pièce', 150, 2, 'sn'], ['jal', 'Jalebi', '50 g', 150, 1, 'sn'],
  ['tacm', 'Tacos français M (2 viandes)', '1 tacos', 1300, 55, 'ff'], ['tacl', 'Tacos français L (3 viandes)', '1 tacos', 1800, 75, 'ff'],
  ['keb', 'Sandwich kebab (sans frites)', '1 sandwich', 750, 35, 'ff'], ['kebf', 'Assiette kebab frites', '1 assiette', 1100, 45, 'ff'],
  ['burg', 'Cheeseburger', '1 burger', 300, 15, 'ff'], ['burg2', 'Burger gourmet / double', '1 burger', 750, 40, 'ff'], ['frit', 'Frites', 'portion moyenne (150 g)', 450, 5, 'ff'],
  ['tend', 'Tenders / wings frits', '6 pièces', 450, 30, 'ff'], ['nug', 'Nuggets', '6 pièces', 270, 15, 'ff'], ['piz', 'Pizza', '1 part (¼ de pizza)', 300, 13, 'ff'],
  ['pani', 'Panini poulet', '1 panini', 550, 28, 'ff'], ['sandp', 'Sandwich poulet (boulangerie)', '1 sandwich', 500, 25, 'ff'], ['wrap', 'Wrap poulet', '1 wrap', 550, 30, 'ff'], ['nchs', 'Cheese naan', '1 pièce', 450, 15, 'ff'],
  ['nouil', 'Nouilles sautées poulet', '1 portion (350 g)', 650, 30, 'as'], ['cant', 'Riz cantonais', '1 portion (300 g)', 520, 15, 'as'], ['curt', 'Poulet curry thaï + riz', '1 assiette', 750, 35, 'as'],
  ['aigr', 'Poulet aigre-doux + riz', '1 assiette', 800, 30, 'as'], ['padt', 'Pad thaï poulet', '1 assiette', 650, 28, 'as'], ['bobun', 'Bo bun bœuf', '1 bol', 550, 28, 'as'],
  ['pho', 'Pho bœuf', '1 bol', 450, 30, 'as'], ['ram', 'Ramen poulet', '1 bol', 600, 30, 'as'], ['nems', 'Nems', '2 pièces', 260, 8, 'as'], ['ravv', 'Raviolis vapeur', '6 pièces', 250, 12, 'as'],
  ['sush', 'Sushis / makis saumon', '6 pièces', 250, 10, 'as'], ['poke', 'Poke bowl saumon', '1 bowl', 600, 30, 'as'], ['rizb', 'Riz blanc (asiatique)', '1 bol (200 g)', 260, 5, 'as'],
  ['bag', 'Baguette', '¼ de baguette (60 g)', 150, 5, 'pa'], ['pmie', 'Pain de mie nature', '1 tranche', 70, 2.5, 'pa'], ['pate', 'Pâtes cuites nature', '200 g', 300, 11, 'pa'],
  ['bolo', 'Pâtes bolognaise', '1 assiette', 650, 30, 'pa'], ['carbo', 'Pâtes carbonara (dinde)', '1 assiette', 750, 30, 'pa'], ['pdt', 'Pommes de terre cuites', '200 g', 170, 4, 'pa'], ['lent', 'Lentilles cuites', '200 g', 230, 18, 'pa'],
  ['croi', 'Croissant', '1 pièce', 230, 4, 'pd'], ['pac', 'Pain au chocolat', '1 pièce', 280, 5, 'pd'], ['cer', 'Céréales + lait', '40 g + 200 ml', 230, 9, 'pd'],
  ['sh5', 'Steak haché 5 %', '125 g', 170, 26, 'ba'], ['sh15', 'Steak haché 15 %', '125 g', 240, 24, 'ba'], ['pois', 'Poisson blanc', '150 g', 130, 28, 'ba'], ['saum', 'Saumon', '150 g', 300, 30, 'ba'],
  ['thon', 'Thon en boîte au naturel', '100 g égoutté', 115, 26, 'ba'], ['jdin', 'Jambon de dinde', '2 tranches', 60, 11, 'ba'], ['from', 'Fromage (emmental)', '30 g', 115, 8, 'ba'],
  ['yaon', 'Yaourt nature', '1 pot', 60, 4, 'ba'], ['lait', 'Lait demi-écrémé', '250 ml', 115, 8, 'ba'], ['avo', 'Avocat', '½ avocat', 160, 2, 'ba'], ['amand', 'Amandes', '30 g', 175, 6, 'ba'],
  ['choc', 'Chocolat', '2 carreaux (20 g)', 110, 1, 'sn'], ['bisc', 'Biscuits', '4 biscuits (40 g)', 190, 2, 'sn'], ['glace', 'Glace', '2 boules', 250, 4, 'sn'],
  ['jus', "Jus d'orange", '25 cl', 110, 1, 'bo'],
  ['oeuf', 'Œuf dur ou poché', '1 pièce', 75, 6.5, 'ba'], ['poul', 'Poulet grillé', '150 g', 240, 45, 'ba'], ['fb', 'Fromage blanc 0 %', '200 g', 90, 15, 'ba'], ['whey', 'Whey', '1 dose', 120, 24, 'ba'], ['fruit', 'Fruit', '1 pièce', 80, 1, 'ba']
];
export const LIB: Food[] = RAW.map(([id, name, portion, kcal, prot, cat]) => ({ id, name, portion, kcal, prot, cat }));
/** Plats proposés en « un appui » tant qu'il n'y a pas d'historique */
export const QUICK_DEFAULT = ['kar', 'roti', 'daalm', 'tik', 'chaim', 'whey'];
export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
