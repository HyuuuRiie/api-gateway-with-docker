var DataTypes = require("sequelize").DataTypes;
var _SequelizeMetum = require("./SequelizeMetum");
var _Country = require("./country");
var _Department = require("./department");
var _Dependent = require("./dependent");
var _Employee = require("./employee");
var _Job = require("./job");
var _Location = require("./location");
var _Region = require("./region");

function initModels(sequelize) {
  var SequelizeMetum = _SequelizeMetum(sequelize, DataTypes);
  var Country = _Country(sequelize, DataTypes);
  var Department = _Department(sequelize, DataTypes);
  var Dependent = _Dependent(sequelize, DataTypes);
  var Employee = _Employee(sequelize, DataTypes);
  var Job = _Job(sequelize, DataTypes);
  var Location = _Location(sequelize, DataTypes);
  var Region = _Region(sequelize, DataTypes);

  Location.belongsTo(Country, { as: "country", foreignKey: "country_id"});
  Country.hasMany(Location, { as: "locations", foreignKey: "country_id"});
  Employee.belongsTo(Department, { as: "department", foreignKey: "department_id"});
  Department.hasMany(Employee, { as: "employees", foreignKey: "department_id"});
  Dependent.belongsTo(Employee, { as: "employee", foreignKey: "employee_id"});
  Employee.hasMany(Dependent, { as: "dependents", foreignKey: "employee_id"});
  Employee.belongsTo(Employee, { as: "manager", foreignKey: "manager_id"});
  Employee.hasMany(Employee, { as: "employees", foreignKey: "manager_id"});
  Employee.belongsTo(Job, { as: "job", foreignKey: "job_id"});
  Job.hasMany(Employee, { as: "employees", foreignKey: "job_id"});
  Department.belongsTo(Location, { as: "location", foreignKey: "location_id"});
  Location.hasMany(Department, { as: "departments", foreignKey: "location_id"});
  Country.belongsTo(Region, { as: "region", foreignKey: "region_id"});
  Region.hasMany(Country, { as: "countries", foreignKey: "region_id"});

  return {
    SequelizeMetum,
    Country,
    Department,
    Dependent,
    Employee,
    Job,
    Location,
    Region,
  };
}
module.exports = initModels;
module.exports.initModels = initModels;
module.exports.default = initModels;
