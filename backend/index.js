const app = require('./src/server');
const { PORT } = require('./src/config/env');

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
