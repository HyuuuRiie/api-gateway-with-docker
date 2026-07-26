const EmployeeService = require('./employee.service');
const response = require('../../shared/utils/response');

const EmployeeController = {
  async index(req, res, next) {
    try {
      const { data, pagination } = await EmployeeService.getAll(req.query);
      response.paginate(res, data, pagination, 'Daftar employee berhasil diambil');
    } catch (e) { next(e); }
  },

  async show(req, res, next) {
    try {
      const data = await EmployeeService.getById(Number(req.params.id));
      response.success(res, data, 'Detail employee berhasil diambil');
    } catch (e) { next(e); }
  },

  async store(req, res, next) {
    try {
      const data = await EmployeeService.create(req.body);
      response.success(res, data, 'Employee berhasil dibuat', 201);
    } catch (e) { next(e); }
  },

  async update(req, res, next) {
    try {
      const data = await EmployeeService.update(Number(req.params.id), req.body);
      response.success(res, data, 'Employee berhasil diupdate');
    } catch (e) { next(e); }
  },

  async destroy(req, res, next) {
    try {
      const data = await EmployeeService.remove(Number(req.params.id));
      response.success(res, data, 'Employee berhasil dihapus');
    } catch (e) { next(e); }
  },
};

module.exports = EmployeeController;