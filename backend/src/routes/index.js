const express = require('express');
const router = express.Router();
const authRoutes = require('./auth');

// rotas da api
router.get('/', (req, res) => {
  res.json({ message: 'valimais tcc 2026' });
});

router.use('/auth', authRoutes);

module.exports = router;
