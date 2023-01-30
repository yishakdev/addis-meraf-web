"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("Users", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      first_name: {
        type: Sequelize.STRING,
      },
      last_name: {
        type: Sequelize.STRING,
      },
      phone: {
        type: Sequelize.STRING,
      },
      password: {
        type: Sequelize.STRING,
      },
      avatar: {
        type: Sequelize.STRING,
      },
      role: {
        type: Sequelize.STRING,
      },
      referral_code: {
        type: Sequelize.STRING,
      },
      referred_by: {
        type: Sequelize.STRING,
      },
      qrcode: {
        type: Sequelize.STRING,
      },
      point: {
        type: Sequelize.STRING,
      },
      balance: {
        type: Sequelize.STRING,
      },
      round: {
        type: Sequelize.STRING,
      },
      token: {
        type: Sequelize.STRING,
      },
      status: {
        type: Sequelize.STRING,
      },
      bank_name: {
        type: Sequelize.STRING,
      },
      account_holder_name: {
        type: Sequelize.STRING,
      },
      account_number: {
        type: Sequelize.STRING,
      },
      receipt: {
        type: Sequelize.STRING,
      },
      hasPayedCommission: {
        type: Sequelize.STRING,
      },
      hasFinishedCurrentRound: {
        type: Sequelize.STRING,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("Users");
  },
};
