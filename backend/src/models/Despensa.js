const { DataTypes } = require('sequelize');
const sequelize = require('../config/db-config');

const Despensa = sequelize.define('Despensa', {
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
  produto_codigo_barras: {
    type: DataTypes.TEXT,
    allowNull: false,
    references: {
      model: 'produtos',
      key: 'codigo_barras',
    },
  },
  validade: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  quantidade: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  status: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'despensa',
  timestamps: true,
});

module.exports = Despensa;
