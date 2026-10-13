const { Op } = require('sequelize');
const { Receita, Despensa, Produto } = require('../models');
const { gerarReceita: gerarReceitaComIA } = require('../services/receita-ia-service');

// dias até a validade (YYYY-MM-DD); negativo = vencido; null = sem validade
function diasParaVencer(validade) {
  if (!validade) return null;
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const exp = new Date(`${validade}T00:00:00`);
  return Math.ceil((exp.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
}

// GET /api/receitas
// lista as receitas salvas do usuário autenticado
const listarReceitas = async (req, res, next) => {
  try {
    const receitas = await Receita.findAll({
      where: { usuario_id: req.usuario.id },
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ receitas });
  } catch (error) {
    next(error);
  }
};

// POST /api/receitas/gerar
// gera uma receita com IA a partir dos itens escolhidos da despensa: body { itens: [id, ...] }
const gerarReceita = async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body.itens) ? req.body.itens.map(Number).filter(Number.isInteger) : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'Selecione pelo menos um ingrediente.' });
    }

    const itens = await Despensa.findAll({
      where: {
        id: { [Op.in]: ids },
        usuario_id: req.usuario.id,
        [Op.or]: [{ status: null }, { status: { [Op.notIn]: ['consumido', 'descartado'] } }],
      },
      include: [{ model: Produto, as: 'Produto' }],
    });

    const ingredientes = itens
      .map((i) => ({
        nome: i.Produto?.nome ?? 'Produto',
        marca: i.Produto?.marca,
        alergenos: i.Produto?.alergenos,
        quantidade: i.quantidade,
        dias: diasParaVencer(i.validade),
      }))
      // o que vence primeiro vem primeiro; itens vencidos não vão para a receita
      .filter((i) => i.dias === null || i.dias >= 0)
      .sort((a, b) => (a.dias ?? Infinity) - (b.dias ?? Infinity));

    if (ingredientes.length === 0) {
      return res.status(400).json({ error: 'Nenhum dos ingredientes selecionados está dentro da validade.' });
    }

    const receita = await gerarReceitaComIA(ingredientes);

    return res.status(200).json({ receita });
  } catch (error) {
    next(error);
  }
};

// POST /api/receitas
// salva uma receita; conteudo e ingredientes chegam como texto (o app envia JSON serializado)
const salvarReceita = async (req, res, next) => {
  try {
    const { titulo, conteudo, ingredientes } = req.body;

    if (!titulo || !String(titulo).trim()) {
      return res.status(400).json({ error: 'Título da receita é obrigatório.' });
    }

    const receita = await Receita.create({
      usuario_id: req.usuario.id,
      titulo: String(titulo).trim(),
      conteudo: conteudo || null,
      ingredientes: ingredientes || null,
    });

    return res.status(201).json({ message: 'Receita salva com sucesso.', receita });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/receitas/:id
const removerReceita = async (req, res, next) => {
  try {
    const receita = await Receita.findOne({
      where: { id: req.params.id, usuario_id: req.usuario.id },
    });
    if (!receita) {
      return res.status(404).json({ error: 'Receita não encontrada.' });
    }

    await receita.destroy();

    return res.status(200).json({ message: 'Receita removida.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listarReceitas, gerarReceita, salvarReceita, removerReceita };
