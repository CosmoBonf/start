'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = await bcrypt.hash('admin123', 10);

    return queryInterface.bulkInsert('users', [
      {
        name: 'Administrador',
        email: 'akira@unmk.com.br',
        password: hashedPassword,
        type: 'admin',
        mei_company: null,
        mei_limit: 81000.00,
        pix_key: null,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('users', {
      email: 'admin@controlefinanceiro.com'
    }, {});
  }
};