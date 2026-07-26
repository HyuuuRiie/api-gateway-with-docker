const express = require('express');
const departmentRoutes  = require('./modules/departments/department.routes');
const departmentRoutesBase  = require('./modules/departments-base/department.routes');
const employeeRoutes = require('./modules/employees/employee.routes');

const router = express.Router();

router.use('/departments', departmentRoutes);
router.use('/departments-base', departmentRoutesBase);
router.use('/employees', employeeRoutes);

module.exports = router;
  