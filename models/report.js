"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Report extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.User, {
        foreignKey: "reporter_id",
        as: "reporter",
      });
      this.belongsTo(models.User, {
        foreignKey: "reported_id",
        as: "reported",
      });
    }
  }
  Report.init(
    {
      reporter_id: DataTypes.STRING,
      reported_id: DataTypes.STRING,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Report",
    }
  );
  return Report;
};
