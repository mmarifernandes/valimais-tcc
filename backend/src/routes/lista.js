const express = require('express');
const router = express.Router();
const { autenticar } = require('../middlewares/auth');
const {
  listarLista,
  adicionarNaLista,
  adicionarDaDespensa,
  removerDaLista,
  limparLista,
} = require('../controllers/lista-controller');

// GET    /api/lista - lista os itens da lista de compras do usuário
router.get('/', autenticar, listarLista);

// POST   /api/lista - adiciona um item digitado manualmente
router.post('/', autenticar, adicionarNaLista);

// POST   /api/lista/despensa/:despensaId - adiciona à lista um item que está na despensa
router.post('/despensa/:despensaId', autenticar, adicionarDaDespensa);

// DELETE /api/lista - apaga todos os itens da lista
router.delete('/', autenticar, limparLista);

// DELETE /api/lista/:id - remove um item da lista
router.delete('/:id', autenticar, removerDaLista);

module.exports = router;
