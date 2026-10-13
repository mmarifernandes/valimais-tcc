const { ListaDeCompras, Despensa, Produto } = require('../models');

// GET /api/lista
// lista os itens da lista de compras do usuário autenticado
const listarLista = async (req, res, next) => {
  try {
    const itens = await ListaDeCompras.findAll({
      where: { usuario_id: req.usuario.id },
      order: [['createdAt', 'ASC']],
    });

    return res.status(200).json({ itens });
  } catch (error) {
    next(error);
  }
};

// POST /api/lista
// adiciona um item digitado manualmente à lista
const adicionarNaLista = async (req, res, next) => {
  try {
    const { nome, quantidade, observacao } = req.body;

    if (!nome || !String(nome).trim()) {
      return res.status(400).json({ error: 'Nome do produto é obrigatório.' });
    }

    const qtd = parseInt(quantidade, 10);

    const item = await ListaDeCompras.create({
      usuario_id: req.usuario.id,
      nome: String(nome).trim(),
      quantidade: Number.isNaN(qtd) || qtd <= 0 ? 1 : qtd,
      observacao: observacao ? String(observacao).trim() : null,
    });

    return res.status(201).json({ message: 'Item adicionado à lista.', item });
  } catch (error) {
    next(error);
  }
};

// POST /api/lista/despensa/:despensaId
// adiciona à lista um item da despensa (a despensa não é alterada)
// se o produto já está na lista, não duplica
const adicionarDaDespensa = async (req, res, next) => {
  try {
    const usuario_id = req.usuario.id;
    const { despensaId } = req.params;

    const itemDespensa = await Despensa.findOne({
      where: { id: despensaId, usuario_id },
      include: [{ model: Produto, as: 'Produto' }],
    });
    if (!itemDespensa) {
      return res.status(404).json({ error: 'Item não encontrado na despensa.' });
    }

    const existente = await ListaDeCompras.findOne({
      where: {
        usuario_id,
        produto_codigo_barras: itemDespensa.produto_codigo_barras,
        comprado: false,
      },
    });
    if (existente) {
      return res.status(200).json({ message: 'Produto já está na lista.', item: existente, jaExistia: true });
    }

    const item = await ListaDeCompras.create({
      usuario_id,
      produto_codigo_barras: itemDespensa.produto_codigo_barras,
      nome: itemDespensa.Produto?.nome ?? 'Produto',
      quantidade: itemDespensa.quantidade || 1,
    });

    return res.status(201).json({ message: 'Produto adicionado à lista.', item, jaExistia: false });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/lista/:id
const removerDaLista = async (req, res, next) => {
  try {
    const item = await ListaDeCompras.findOne({
      where: { id: req.params.id, usuario_id: req.usuario.id },
    });
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado na lista.' });
    }

    await item.destroy();

    return res.status(200).json({ message: 'Item removido da lista.' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/lista
// apaga todos os itens da lista do usuário
const limparLista = async (req, res, next) => {
  try {
    await ListaDeCompras.destroy({ where: { usuario_id: req.usuario.id } });

    return res.status(200).json({ message: 'Lista apagada.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarLista,
  adicionarNaLista,
  adicionarDaDespensa,
  removerDaLista,
  limparLista,
};
