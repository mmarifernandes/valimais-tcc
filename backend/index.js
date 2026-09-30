const app = require('./src/server');
const { PORT } = require('./src/config/env');
const sequelize = require('./src/config/db-config');
require('./src/models'); // carrega os models e dispara os associate

async function init() {
  try {
    await sequelize.authenticate();
    console.log('Conexão com o banco de dados estabelecida com sucesso.');

    // { force: true } recria as tabelas (usar apenas em desenvolvimento)
    // { alter: true } atualiza as tabelas sem recriar
    await sequelize.sync({ alter: false });
    console.log('Modelos sincronizados com o banco de dados.');

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao conectar com o banco de dados:', error);
    process.exit(1);
  }
}

init();
