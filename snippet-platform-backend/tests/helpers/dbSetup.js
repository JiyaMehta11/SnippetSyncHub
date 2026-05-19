const { sequelize } = require('../../models');

async function initDatabase() {
  await sequelize.sync({ force: true });
}

async function resetDatabase() {
  await sequelize.sync({ force: true });
}

async function closeDatabase() {
  await sequelize.close();
}

module.exports = {
  initDatabase,
  resetDatabase,
  closeDatabase,
};
