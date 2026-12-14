const axios = require('axios');
const { Produto } = require('../models');
const { normalizarCategoria, normalizarAlergenos } = require('../utils/normalizar-produto');

const OPEN_FOOD_FACTS_URL = 'https://world.openfoodfacts.org/api/v2/product';

//busca produto por codigo de barras (local primeiro, api depois)

async function buscarProdutoPorBarcode(barcode) {
  // 1. tenta buscar no banco local 
  const produtoLocal = await Produto.findOne({ where: { codigo_barras: barcode } });
  if (produtoLocal) {
    return { produto: produtoLocal, origem: 'local' };
  }

  // 2. consulta a api open food facts
  const response = await axios.get(`${OPEN_FOOD_FACTS_URL}/${barcode}`);
  const data = response.data;

  if (data.status !== 1) {
    return null;
  }

  const p = data.product;

  // 3. salva no banco para consultas futuras
  const novoProduto = await Produto.create({
    codigo_barras: p.code || barcode,
    nome: p.product_name || 'Produto sem nome',
    marca: p.brands || null,
    imagem_url: p.image_url || null,
    // categoria e alérgenos chegam em vários idiomas e em listas longas: padroniza para o formato do app
    categoria: normalizarCategoria(p.categories_tags, p.categories),
    alergenos: normalizarAlergenos(p.allergens_tags?.length ? p.allergens_tags : p.allergens),
    ingredientes_text: p.ingredients_text || null,
    ingredientes_array: p.ingredients || [],
  });

  return { produto: novoProduto, origem: 'api' };
}

module.exports = { buscarProdutoPorBarcode };
