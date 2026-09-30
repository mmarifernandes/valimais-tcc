const express = require('express');
const router = express.Router();
const { cadastro, login } = require('../controllers/usuario-controller');

// POST /api/auth/cadastro
router.post('/cadastro', cadastro);

// POST /api/auth/login
router.post('/login', login);

module.exports = router;
