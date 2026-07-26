const AppError = require('../../shared/utils/AppError');
const EmployeeRepository = require('./employee.repository');

const EmployeeService = {
  async getAll(query = {}) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, parseInt(query.limit) || 10);
    const search = query.search?.trim() || undefined;
    const departmentId = query.department_id ? parseInt(query.department_id) : undefined;

    return EmployeeRepository.findAll({ page, limit, search, departmentId });
  },

  async getById(employeeId) {
    const employee = await EmployeeRepository.findById(employeeId);
    if (!employee) throw new AppError(`Employee dengan ID ${employeeId} tidak ditemukan`, 404);
    return employee;
  },

  async create(body) {
    const { last_name, email, hire_date, job_id, salary } = body;
    const errors = [];

    // Validasi basic NOT NULL dari schema
    if (!last_name?.trim()) errors.push('last_name wajib diisi');
    if (!email?.trim()) errors.push('email wajib diisi');
    if (!hire_date) errors.push('hire_date wajib diisi');
    if (!job_id) errors.push('job_id wajib diisi');
    if (salary === undefined || salary === null) errors.push('salary wajib diisi');

    if (errors.length > 0) throw new AppError('Validasi gagal', 422, errors);

    return EmployeeRepository.create(body);
  },

  async update(employeeId, body) {
    await this.getById(employeeId); // Pastikan data ada
    const updated = await EmployeeRepository.update(employeeId, body);
    if (!updated) throw new AppError('Gagal mengupdate Employee', 500);
    return updated;
  },

  async remove(employeeId) {
    await this.getById(employeeId);
    await EmployeeRepository.remove(employeeId);
    return { deleted_id: employeeId };
  },
};

module.exports = EmployeeService;