const { Op }     = require('sequelize');
const { sequelize } = require('../../shared/utils/db');

// Lazy require — hindari circular dependency
const getModels = () => require('../../shared/utils/models');

const DepartmentRepository = {

  //GET ALL + pagination + search +  
  async findAll({ page = 1, limit = 10, search, locationId } = {}) {
    const { Department, Location, Employee } = getModels();

    const where = {};
    if (locationId) where.location_id = locationId;
    if (search)     where.department_name = { [Op.iLike]: `%${search}%` };

    const offset = (page - 1) * limit;

    const { rows, count } = await Department.findAndCountAll({
      where,
      limit,
      offset,
      order:    [['department_id', 'ASC']],
      distinct: true,
      include: [
        {
          model:      Location,
          as:         'location',           // ← alias dari init-models
          required:   false,
          attributes: ['location_id', 'street_address', 'city', 'country_id'],
        },
      ],
    });

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total:      count,
        totalPages: Math.ceil(count / limit),
        hasNext:    page < Math.ceil(count / limit),
        hasPrev:    page > 1,
      },
    };
  },

  //GET BY ID — include location + employees 
  async findById(departmentId) {
    const { Department, Location, Employee, Job } = getModels();

    return Department.findOne({
      where: { department_id: departmentId },
      include: [
        {
          model:      Location,
          as:         'location',
          required:   false,
          attributes: ['location_id', 'street_address', 'city', 'country_id'],
        },
        {
          model:      Employee,
          as:         'employees',          
          required:   false,
          attributes: [
            'employee_id', 'first_name', 'last_name',
            'email', 'phone_number', 'hire_date', 'salary', 'job_id',
          ],
          include: [
            {
              model:      Job,
              as:         'job',
              required:   false,
              attributes: ['job_id', 'job_title'],
            },
          ],
        },
      ],
    });
  },

  //CREATE 
  async create({ departmentName, locationId }) {
    const { Department } = getModels();

    const dept = await Department.create({
      department_name: departmentName,
      location_id:     locationId || null,
    });

    return this.findById(dept.department_id);
  },

  //UPDATE — partial update 
  async update(departmentId, { departmentName, locationId }) {
    const { Department } = getModels();

    const updateData = {};
    if (departmentName !== undefined) updateData.department_name = departmentName;
    if (locationId     !== undefined) updateData.location_id     = locationId;

    const [affectedRows] = await Department.update(updateData, {
      where: { department_id: departmentId },
    });

    if (affectedRows === 0) return null;
    return this.findById(departmentId);
  },

  //DELETE 
  async remove(departmentId) {
    const { Department } = getModels();

    const affectedRows = await Department.destroy({
      where: { department_id: departmentId },
    });

    return affectedRows > 0;
  },
};

module.exports = DepartmentRepository;