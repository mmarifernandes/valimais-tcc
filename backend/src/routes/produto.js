const express = require('express');
const router = express.Router();
const { autenticar } = require('../middlewares/auth');
const {
  buscarPorBarcode,
  adicionarNaDespensa,
  listarDespensa,
  atualizarItemDespensa,
  removerItemDespensa,
} = require('../controllers/produto-controller');

// GET  /api/produtos/barcode/:barcode - busca produto por codigo de barras (requer auth)
router.get('/barcode/:barcode', autenticar, buscarPorBarcode);

// GET  /api/despensa - lista despensa do usuário
router.get('/despensa', autenticar, listarDespensa);

// POST /api/despensa - adiciona item à despensa
router.post('/despensa', autenticar, adicionarNaDespensa);

// PUT  /api/despensa/:id - atualiza item da despensa
router.put('/despensa/:id', autenticar, atualizarItemDespensa);

// DELETE /api/despensa/:id - remove item da despensa
router.delete('/despensa/:id', autenticar, removerItemDespensa);

module.exports = router;
