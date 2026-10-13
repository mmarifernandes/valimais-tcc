const express = require('express');
const router = express.Router();
const { autenticar } = require('../middlewares/auth');
const {
  listarReceitas,
  gerarReceita,
  salvarReceita,
  removerReceita,
} = require('../controllers/receita-controller');

// GET    /api/receitas - lista as receitas salvas do usuário
router.get('/', autenticar, listarReceitas);

// POST   /api/receitas/gerar - gera uma receita com IA (Ollama) a partir de itens da despensa
router.post('/gerar', autenticar, gerarReceita);

// POST   /api/receitas - salva uma receita
router.post('/', autenticar, salvarReceita);

// DELETE /api/receitas/:id - remove uma receita salva
router.delete('/:id', autenticar, removerReceita);

module.exports = router;
