const { DataTypes } = require('sequelize');
const sequelize = require('../config/db-config');

const ListaDeCompras = sequelize.define('ListaDeCompras', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  // nulo para itens digitados manualmente, sem produto cadastrado
  produto_codigo_barras: {
    type: DataTypes.TEXT,
    allowNull: true,
    references: {
      model: 'produtos',
      key: 'codigo_barras',
    },
  },
  nome: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  observacao: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  quantidade: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  comprado: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  tableName: 'lista_de_compras',
  timestamps: true,
});

module.exports = ListaDeCompras;
