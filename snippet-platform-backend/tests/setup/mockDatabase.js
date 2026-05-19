jest.mock('../../config/db', () => {
  const { Sequelize } = require('sequelize');

  return new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
  });
});
