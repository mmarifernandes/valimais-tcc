const express = require('express');
const app = express();

// middlewares globais
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// rotas
const routes = require('./routes');
app.use('/api', routes);



module.exports = app;
