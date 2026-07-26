const AppError = require('../utils/AppError');

class BaseService {
    /**
     * @param {BaseRepository} repository
     * @param {string} entityName — nama entitas untuk pesan error, e.g. 'Department'
     */
    constructor(repository, entityName = 'Data') {
        this.repository = repository;
        this.entityName = entityName;
    }

    // ── GET ALL ────────────────────────────────────────────────
    async getAll(query = {}) {
        const page = Math.max(1, parseInt(query.page) || 1);
        const limit = Math.min(100, parseInt(query.limit) || 10);
        return this.repository.findAll({ page, limit });
    }

    // ── GET BY ID ─────────────────────────────────────────────
    async getById(id) {
        const data = await this.repository.findById(id);
        if (!data)
            throw new AppError(`${this.entityName} dengan ID ${id} tidak ditemukan`, 404);
        return data;
    }

    // ── CREATE ────────────────────────────────────────────────
    async create(body) {
        return this.repository.create(body);
    }

    // ── UPDATE ────────────────────────────────────────────────
    async update(id, body) {
        await this.getById(id); // pastikan data ada
        const updated = await this.repository.update(id, body);
        if (!updated)
            throw new AppError(`Gagal mengupdate ${this.entityName}`, 500);
        return updated;
    }

    // ── DELETE ────────────────────────────────────────────────
    async remove(id) {
        await this.getById(id); // pastikan data ada
        await this.repository.remove(id);
        return { deleted_id: id };
    }
}

module.exports = BaseService;