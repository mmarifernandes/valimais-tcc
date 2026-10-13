// normaliza dados da api open food facts

const semAcento = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const TAGS_POR_CATEGORIA = [
  ['Congelados', ['frozen-foods', 'frozen-desserts', 'ice-creams', 'frozen-meals', 'frozen-vegetables']],
  ['Bebidas', ['beverages', 'non-alcoholic-beverages', 'alcoholic-beverages', 'waters', 'sodas', 'juices',
    'fruit-juices', 'beers', 'wines', 'coffees', 'teas', 'carbonated-drinks']],
  ['Laticínios', ['dairies', 'milks', 'cheeses', 'yogurts', 'butters', 'creams', 'fermented-milk-products',
    'condensed-milks', 'dairy-desserts']],
  ['Carnes', ['meats', 'meats-and-their-products', 'fishes', 'fishes-and-their-products', 'seafood', 'poultries',
    'sausages', 'hams', 'fresh-meats']],
  ['Padaria', ['breads', 'sliced-breads', 'buns', 'baguettes', 'pastries']],
  ['Hortifrúti', ['fruits', 'vegetables', 'fresh-fruits', 'fresh-vegetables', 'fruits-and-vegetables']],
];

const PALAVRAS_POR_CATEGORIA = [
  ['Congelados', /congelad|frozen|surgelad/],
  ['Bebidas', /bebida|suco|refrigerante|agua mineral|cerveja|vinho|cafe\b|beverage|drink|juice|boisson/],
  ['Laticínios', /laticin|leite|queijo|iogurte|manteiga|requeijao|creme de leite|dairy|dairies|milk|cheese|yogurt|yoghurt|lait\b|fromage/],
  ['Carnes', /carne|frango|peixe|linguica|salsicha|presunto|bacon|meat|fish|poultry|sausage|viande|poisson/],
  ['Padaria', /padaria|\bpao\b|\bpaes\b|bread|bakery|boulangerie|\bpains?\b/],
  ['Hortifrúti', /hortifruti|hortalica|fruta|verdura|legume|fruit|vegetable|legume/],
];

const GENERICAS = /plant-based foods and beverages|plant-based foods|alimentos e bebidas de origem vegetal|alimentos de origem vegetal/g;

const semPrefixo = (tag) => String(tag).replace(/^[a-z]{2}:/i, '').trim().toLowerCase();

function normalizarCategoria(tags, texto) {
  const listaTags = (Array.isArray(tags) ? tags : []).map(semPrefixo).filter(Boolean);

  if (listaTags.length > 0) {
    for (const [categoria, validas] of TAGS_POR_CATEGORIA) {
      if (listaTags.some((t) => validas.includes(t))) return categoria;
    }
    return 'Mercearia';
  }

  const bruto = semAcento(texto || '').replace(GENERICAS, '').trim();
  if (!bruto) return null;
  for (const [categoria, regex] of PALAVRAS_POR_CATEGORIA) {
    if (regex.test(bruto)) return categoria;
  }
  return 'Mercearia';
}

// alérgenos em português (tags em inglês, e palavras comuns em francês/inglês)
const ALERGENOS = {
  milk: 'Leite', lait: 'Leite', leite: 'Leite',
  gluten: 'Glúten', 'glúten': 'Glúten', wheat: 'Trigo', ble: 'Trigo', trigo: 'Trigo',
  eggs: 'Ovos', egg: 'Ovos', oeufs: 'Ovos', ovos: 'Ovos',
  soybeans: 'Soja', soja: 'Soja', soy: 'Soja',
  nuts: 'Castanhas', 'fruits a coque': 'Castanhas', castanhas: 'Castanhas',
  peanuts: 'Amendoim', arachides: 'Amendoim', amendoim: 'Amendoim',
  fish: 'Peixe', poisson: 'Peixe', peixe: 'Peixe',
  crustaceans: 'Crustáceos', crustaces: 'Crustáceos', 'crustáceos': 'Crustáceos',
  molluscs: 'Moluscos', mollusques: 'Moluscos', moluscos: 'Moluscos',
  celery: 'Aipo', celeri: 'Aipo', aipo: 'Aipo',
  mustard: 'Mostarda', moutarde: 'Mostarda', mostarda: 'Mostarda',
  'sesame-seeds': 'Gergelim', sesame: 'Gergelim', gergelim: 'Gergelim',
  'sulphur-dioxide-and-sulphites': 'Sulfitos', sulfites: 'Sulfitos', sulfitos: 'Sulfitos',
  lupin: 'Tremoço', 'tremoço': 'Tremoço',
};

function capitalizar(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// aceita array de tags ("en:milk") ou texto separado por vírgula; devolve "Leite, Glúten" ou null
function normalizarAlergenos(entrada) {
  const itens = Array.isArray(entrada) ? entrada : String(entrada || '').split(',');
  const vistos = [];
  for (const item of itens) {
    const limpo = semPrefixo(item);
    if (!limpo) continue;
    const nome = ALERGENOS[semAcento(limpo)] || ALERGENOS[limpo] || capitalizar(limpo.replace(/-/g, ' '));
    if (!vistos.includes(nome)) vistos.push(nome);
  }
  return vistos.length > 0 ? vistos.join(', ') : null;
}

const pareceCru = (s) => !!s && (s.includes(',') || /(^|\s)[a-z]{2}:/i.test(s) || s.length > 25);

module.exports = { normalizarCategoria, normalizarAlergenos, pareceCru };
