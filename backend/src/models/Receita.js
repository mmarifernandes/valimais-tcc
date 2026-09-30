const { DataTypes } = require('sequelize');
const sequelize = require('../config/db-config');

const Receita = sequelize.define('Receita', {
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
  titulo: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  conteudo: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  ingredientes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'receitas',
  timestamps: true,
});

module.exports = Receita;
