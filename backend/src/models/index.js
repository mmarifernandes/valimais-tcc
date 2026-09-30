const Usuario = require('./Usuario');
const Produto = require('./Produto');
const Despensa = require('./Despensa');
const ListaDeCompras = require('./ListaDeCompras');
const Receita = require('./Receita');

// usuário 1:N despensa
Usuario.hasMany(Despensa, { foreignKey: 'usuario_id' });
Despensa.belongsTo(Usuario, { foreignKey: 'usuario_id', targetKey: 'id' });

// usuário 1:N lista_de_compras
Usuario.hasMany(ListaDeCompras, { foreignKey: 'usuario_id' });
ListaDeCompras.belongsTo(Usuario, { foreignKey: 'usuario_id', targetKey: 'id' });

// usuário 1:N receitas
Usuario.hasMany(Receita, { foreignKey: 'usuario_id' });
Receita.belongsTo(Usuario, { foreignKey: 'usuario_id', targetKey: 'id' });

// produto 1:N despensa
Produto.hasMany(Despensa, { foreignKey: 'produto_codigo_barras' });
Despensa.belongsTo(Produto, { foreignKey: 'produto_codigo_barras', targetKey: 'codigo_barras' });

// produto 1:N lista_de_compras
Produto.hasMany(ListaDeCompras, { foreignKey: 'produto_codigo_barras' });
ListaDeCompras.belongsTo(Produto, { foreignKey: 'produto_codigo_barras', targetKey: 'codigo_barras' });

module.exports = { Usuario, Produto, Despensa, ListaDeCompras, Receita };
