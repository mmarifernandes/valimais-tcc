const express = require('express');
const router = express.Router();

//rotas da api

router.get('/', (req, res) => {
  res.json({ message: 'valimais tcc 2026' });
});

module.exports = router;
