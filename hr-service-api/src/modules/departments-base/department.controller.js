const BaseController       = require('../../shared/base/base.controller');
const DepartmentService    = require('./department.service');
const DepartmentRepository = require('./department.repository');
const models               = require('../../shared/utils/models');

// Wiring — instantiate sekali
const repository = new DepartmentRepository(models);
const service    = new DepartmentService(repository);

class DepartmentController extends BaseController {
  constructor() {
    super(service);  // ← semua CRUD sudah dihandle BaseController
  }
  // karena semua method di extend dari base, 
  // kita ga usah tambahkan method apapapun
  // Kalau butuh endpoint tambahan, tambah di sini:
  // async getByLocation(req, res, next) { ... }
}

const controller = new DepartmentController();
module.exports = controller;