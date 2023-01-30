"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  User.init(
    {
      first_name: DataTypes.STRING,
      last_name: DataTypes.STRING,
      phone: DataTypes.STRING,
      password: DataTypes.STRING,
      avatar: DataTypes.STRING,
      role: DataTypes.STRING,
      referral_code: DataTypes.STRING,
      referred_by: DataTypes.STRING,
      qrcode: DataTypes.STRING,
      point: DataTypes.STRING,
      balance: DataTypes.STRING,
      round: DataTypes.STRING,
      token: DataTypes.STRING,
      status: DataTypes.STRING,
      bank_name: DataTypes.STRING,
      account_holder_name: DataTypes.STRING,
      account_number: DataTypes.STRING,
      receipt: DataTypes.STRING,
      numberOfApprovals: DataTypes.STRING,
      hasPayedCommission: DataTypes.STRING,
      hasFinishedCurrentRound: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "User",
    }
  );
  return User;
};
