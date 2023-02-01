"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Notification extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.User, { foreignKey: "payer_id" });
    }
  }
  Notification.init(
    {
      payer_id: DataTypes.STRING,
      receiver_id: DataTypes.STRING,
      status: DataTypes.STRING,
      payed_amount: DataTypes.STRING,
      round: DataTypes.STRING,
      receipt: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Notification",
    }
  );
  return Notification;
};
