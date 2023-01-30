'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Notifications', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      payer_id: {
        type: Sequelize.STRING
      },
      receiver_id: {
        type: Sequelize.STRING
      },
      status: {
        type: Sequelize.STRING
      },
      payed_amount: {
        type: Sequelize.STRING
      },
      round: {
        type: Sequelize.STRING
      },
      receipt: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Notifications');
  }
};