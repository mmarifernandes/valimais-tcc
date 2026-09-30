const express = require('express');
const app = express();
const errorHandler = require('./middlewares/errorHandler');

// middlewares globais
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// permite requisições do frontend
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// rotas
const routes = require('./routes');
app.use('/api', routes);

// tratamento de erros (deve ser o último middleware)
app.use(errorHandler);

module.exports = app;
