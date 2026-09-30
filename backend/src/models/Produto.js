const { DataTypes } = require('sequelize');
const sequelize = require('../config/db-config');

const Produto = sequelize.define('Produto', {
  codigo_barras: {
    type: DataTypes.TEXT,
    primaryKey: true,
    allowNull: false,
  },
  nome: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  marca: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  imagem_url: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  categoria: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  alergenos: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  ingredientes_text: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  ingredientes_array: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
  },
}, {
  tableName: 'produtos',
  timestamps: true,
});

module.exports = Produto;
