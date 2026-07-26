const response = require('../utils/response');

class BaseController {
  /**
   * @param {BaseService} service
   */
  constructor(service) {
    this.service = service;

    // Bind semua method agar 'this' tidak hilang saat dipakai di routes
    this.index   = this.index.bind(this);
    this.show    = this.show.bind(this);
    this.store   = this.store.bind(this);
    this.update  = this.update.bind(this);
    this.destroy = this.destroy.bind(this);
  }

  // GET /resource?page=1&limit=10
  async index(req, res, next) {
    try {
      const { data, pagination } = await this.service.getAll(req.query);
      response.paginate(res, data, pagination, 'Data berhasil diambil');
    } catch (e) { next(e); }
  }

  // GET /resource/:id
  async show(req, res, next) {
    try {
      const data = await this.service.getById(this._parseId(req.params.id));
      response.success(res, data, 'Detail berhasil diambil');
    } catch (e) { next(e); }
  }

  // POST /resource
  async store(req, res, next) {
    try {
      const data = await this.service.create(req.body);
      response.success(res, data, 'Data berhasil dibuat', 201);
    } catch (e) { next(e); }
  }

  // PUT /resource/:id
  async update(req, res, next) {
    try {
      const data = await this.service.update(
        this._parseId(req.params.id),
        req.body
      );
      response.success(res, data, 'Data berhasil diupdate');
    } catch (e) { next(e); }
  }

  // DELETE /resource/:id
  async destroy(req, res, next) {
    try {
      const data = await this.service.remove(this._parseId(req.params.id));
      response.success(res, data, 'Data berhasil dihapus');
    } catch (e) { next(e); }
  }

  // Helper — parse ID, support UUID dan integer
  _parseId(id) {
    const asInt = parseInt(id);
    return isNaN(asInt) ? id : asInt; // UUID tetap string, integer di-parse
  }
}

module.exports = BaseController;