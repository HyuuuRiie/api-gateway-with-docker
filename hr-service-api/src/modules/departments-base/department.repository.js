// src/modules/departments/department.repository.js

const { Op }           = require('sequelize');
const BaseRepository   = require('../../shared/base/base.repository');

class DepartmentRepository extends BaseRepository {
  constructor(models) {
    super(models.Department, 'department_id');  // ← PK
    this.models = models;
  }

  // Override findAll — tambah search + filter + include location
  async findAll({ page = 1, limit = 10, search, locationId } = {}) {
    const where = {};
    if (locationId) where.location_id = locationId;
    if (search)     where.department_name = { [Op.iLike]: `%${search}%` };

    return super.findAll({
      page,
      limit,
      where,
      include: [
        {
          model:    this.models.Location,
          as:       'location',
          required: false,
          attributes: ['location_id', 'street_address', 'city', 'country_id'],
        },
      ],
      order: [['department_id', 'ASC']],
    });
  }

  // Override findById — tambah include location + employees
  async findById(id) {
    return super.findById(id, {
      include: [
        {
          model:    this.models.Location,
          as:       'location',
          required: false,
          attributes: ['location_id', 'street_address', 'city', 'country_id'],
        },
        {
          model:    this.models.Employee,
          as:       'employees',
          required: false,
          attributes: ['employee_id', 'first_name', 'last_name', 'email', 'job_id'],
        },
      ],
    });
  }
}

module.exports = DepartmentRepository;