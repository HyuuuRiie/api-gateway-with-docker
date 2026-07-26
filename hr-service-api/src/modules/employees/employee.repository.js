const { Op } = require('sequelize');

// Lazy require untuk menghindari circular dependency
const getModels = () => require('../../shared/utils/models');

const EmployeeRepository = {
  // GET ALL + Pagination + Search
  async findAll({ page = 1, limit = 10, search, departmentId } = {}) {
    const { Employee, Department, Job } = getModels();
    const where = {};
    
    if (departmentId) where.department_id = departmentId;
    if (search) {
      where[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const offset = (page - 1) * limit;

    const { rows, count } = await Employee.findAndCountAll({
      where,
      limit,
      offset,
      order: [['employee_id', 'ASC']],
      distinct: true,
      include: [
        {
          model: Department,
          as: 'department',
          required: false,
          attributes: ['department_id', 'department_name'],
        },
        {
          model: Job,
          as: 'job',
          required: false,
          attributes: ['job_id', 'job_title'],
        }
      ],
    });

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
        hasNext: page < Math.ceil(count / limit),
        hasPrev: page > 1,
      },
    };
  },

  // GET BY ID — Termasuk data Dependent
  async findById(employeeId) {
    const { Employee, Department, Job, Dependent } = getModels();

    return Employee.findOne({
      where: { employee_id: employeeId },
      include: [
        {
          model: Department,
          as: 'department',
          required: false,
          attributes: ['department_id', 'department_name'],
        },
        {
          model: Job,
          as: 'job',
          required: false,
          attributes: ['job_id', 'job_title'],
        },
        {
          model: Dependent,
          as: 'dependents', // Relasi ke Dependent
          required: false,
          attributes: ['dependent_id', 'first_name', 'last_name', 'relationship']
        }
      ],
    });
  },

  // CREATE
  async create(data) {
    const { Employee, Dependent, sequelize } = getModels();
    
    // Gunakan transaksi agar aman
    const transaction = await sequelize.transaction();
    try {
      const emp = await Employee.create(data, {
        include: [{
          model: Dependent,
          as: 'dependents'
        }],
        transaction
      });
      
      await transaction.commit();
      return this.findById(emp.employee_id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  // UPDATE
  async update(employeeId, data) {
    const { Employee } = getModels();
    const [affectedRows] = await Employee.update(data, {
      where: { employee_id: employeeId },
    });

    if (affectedRows === 0) return null;
    return this.findById(employeeId);
  },

  // DELETE
  async remove(employeeId) {
    const { Employee } = getModels();
    const affectedRows = await Employee.destroy({
      where: { employee_id: employeeId },
    });
    return affectedRows > 0;
  },
};

module.exports = EmployeeRepository;