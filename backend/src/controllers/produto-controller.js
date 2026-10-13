const { buscarProdutoPorBarcode } = require('../services/produto-service');
const { Despensa, Produto } = require('../models');

// GET /api/produtos/barcode/:barcode
// busca produto por codigo de barras (local primeiro, api depois)
const buscarPorBarcode = async (req, res, next) => {
  try {
    const { barcode } = req.params;

    if (!barcode) {
      return res.status(400).json({ error: 'Código de barras não informado.' });
    }

    const resultado = await buscarProdutoPorBarcode(barcode);

    if (!resultado) {
      return res.status(404).json({ error: 'Produto não encontrado para o código informado.' });
    }

    return res.status(200).json({
      produto: resultado.produto,
      origem: resultado.origem, // 'local' ou 'api'
    });
  } catch (error) {
    // 404 da api do open food facts
    if (error.response?.status === 404) {
      return res.status(404).json({ error: 'Produto não encontrado para o código informado.' });
    }
    next(error);
  }
};

// POST /api/despensa
// adiciona um produto à despensa do usuário autenticado
// se o produto ainda não existe na tabela produtos, cria antes
const adicionarNaDespensa = async (req, res, next) => {
  try {
    const usuario_id = req.usuario.id;
    const {
      codigo_barras,
      nome,
      marca,
      imagem_url,
      categoria,
      alergenos,
      ingredientes_text,
      ingredientes_array,
      validade,
      quantidade,
      status,
    } = req.body;

    if (!codigo_barras || !nome) {
      return res.status(400).json({ error: 'Código de barras e nome são obrigatórios.' });
    }

    // upsert: cria ou atualiza o produto com os dados confirmados pelo usuario
    const [produto] = await Produto.upsert({
      codigo_barras,
      nome,
      marca: marca || null,
      imagem_url: imagem_url || null,
      categoria: categoria || null,
      alergenos: alergenos || null,
      ingredientes_text: ingredientes_text || null,
      ingredientes_array: ingredientes_array || [],
    }, { returning: true });


    // cria o item na despensa
    const itemDespensa = await Despensa.create({
      usuario_id,
      produto_codigo_barras: produto.codigo_barras,
      validade: validade || null,
      quantidade: quantidade || 1,
      status: status || 'ativo',
    });

    return res.status(201).json({
      message: 'Produto adicionado à despensa com sucesso.',
      despensa: itemDespensa,
      produto,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/despensa
// lista todos os itens da despensa do usuário autenticado
const listarDespensa = async (req, res, next) => {
  try {
    const usuario_id = req.usuario.id;

    const itens = await Despensa.findAll({
      where: { usuario_id },
      include: [{ model: Produto, as: 'Produto' }],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ itens });
  } catch (error) {
    next(error);
  }
};

// campos do produto que o usuário pode corrigir ao editar um item da despensa
const CAMPOS_PRODUTO_EDITAVEIS = ['nome', 'marca', 'categoria', 'alergenos', 'ingredientes_text'];

// PUT /api/despensa/:id
// atualiza um item da despensa (validade, quantidade, status) 
const atualizarItemDespensa = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuario_id = req.usuario.id;
    const { validade, quantidade, status, produto } = req.body;

    const item = await Despensa.findOne({ where: { id, usuario_id } });
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado na despensa.' });
    }

    if (produto) {
      const dados = {};
      for (const campo of CAMPOS_PRODUTO_EDITAVEIS) {
        if (produto[campo] !== undefined) dados[campo] = String(produto[campo]).trim() || null;
      }
      if ('nome' in dados && !dados.nome) {
        return res.status(400).json({ error: 'O nome do produto não pode ficar vazio.' });
      }
      if (Object.keys(dados).length > 0) {
        await Produto.update(dados, { where: { codigo_barras: item.produto_codigo_barras } });
      }
    }

    await item.update({ validade, quantidade, status });

    return res.status(200).json({ message: 'Item atualizado com sucesso.', despensa: item });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/despensa/:id
// remove um item da despensa do usuário autenticado
const removerItemDespensa = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuario_id = req.usuario.id;

    const item = await Despensa.findOne({ where: { id, usuario_id } });
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado na despensa.' });
    }

    await item.destroy();

    return res.status(200).json({ message: 'Item removido da despensa com sucesso.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  buscarPorBarcode,
  adicionarNaDespensa,
  listarDespensa,
  atualizarItemDespensa,
  removerItemDespensa,
};
