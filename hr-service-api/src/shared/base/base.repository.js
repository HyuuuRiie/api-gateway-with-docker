const { Op } = require('sequelize');

class BaseRepository {
  /**
   * @param {object} model — Sequelize model instance
   * @param {string} primaryKey — nama kolom PK, default 'id'
   */
  constructor(model, primaryKey = 'id') {
    this.model      = model;
    this.primaryKey = primaryKey;
  }

  //GET ALL + pagination 
  async findAll({
    page        = 1,
    limit       = 10,
    where       = {},
    include     = [],
    order       = [],
    attributes  = undefined,
  } = {}) {
    const offset = (page - 1) * limit;

    const { rows, count } = await this.model.findAndCountAll({
      where,
      include,
      order,
      attributes,
      limit,
      offset,
      distinct: true,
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
  }

  //GET BY PK 
  async findById(id, { include = [], attributes = undefined } = {}) {
    return this.model.findOne({
      where:      { [this.primaryKey]: id },
      include,
      attributes,
    });
  }

  //GET ONE by kondisi custom 
  async findOne(where = {}, { include = [], attributes = undefined } = {}) {
    return this.model.findOne({ where, include, attributes });
  }

  //CREATE 
  async create(data) {
    return this.model.create(data);
  }

  //UPDATE 
  async update(id, data) {
    const [affectedRows] = await this.model.update(data, {
      where: { [this.primaryKey]: id },
    });
    if (affectedRows === 0) return null;
    return this.findById(id);
  }

  //DELETE 
  async remove(id) {
    const affectedRows = await this.model.destroy({
      where: { [this.primaryKey]: id },
    });
    return affectedRows > 0;
  }

  //COUNT 
  async count(where = {}) {
    return this.model.count({ where });
  }

  //EXISTS 
  async exists(where = {}) {
    const count = await this.count(where);
    return count > 0;
  }

  //BULK CREATE 
  async bulkCreate(data, options = {}) {
    return this.model.bulkCreate(data, {
      returning: true,
      ...options,
    });
  }
}

module.exports = BaseRepository;