const AppError = require('../../shared/utils/AppError');
const BaseService = require('../../shared/base/base.service');
const DepartmentRepository = require('./department.repository');

class DepartmentService extends BaseService {
    constructor(repository) {
        super(repository, 'Department');  // ← nama entity department
    }

    // Override getAll — tambah validasi query + search + locationId
    async getAll(query = {}) {
        const page = Math.max(1, parseInt(query.page) || 1);
        const limit = Math.min(100, parseInt(query.limit) || 10);
        const search = query.search?.trim() || undefined;
        const locationId = query.location_id
            ? parseInt(query.location_id)
            : undefined;

        return this.repository.findAll({ page, limit, search, locationId });
    }

    // Override create — tambah validasi
    async create(body) {
        const { department_name, location_id } = body;

        const errors = [];
        if (!department_name?.trim())
            errors.push('department_name wajib diisi');
        if (department_name?.trim()?.length > 30)
            errors.push('department_name maksimal 30 karakter');
        if (location_id != null && isNaN(Number(location_id)))
            errors.push('location_id harus berupa angka');

        if (errors.length > 0)
            throw new AppError('Validasi gagal', 422, errors);

        return this.repository.create({
            department_name: department_name.trim(),
            location_id: location_id ? Number(location_id) : null,
        });
    }

    // Override update — tambah validasi
    async update(id, body) {
        await this.getById(id);

        const { department_name, location_id } = body;
        const errors = [];

        if (department_name !== undefined) {
            if (!department_name?.trim())
                errors.push('department_name tidak boleh kosong');
            if (department_name?.trim()?.length > 30)
                errors.push('department_name maksimal 30 karakter');
        }
        if (location_id != null && isNaN(Number(location_id)))
            errors.push('location_id harus berupa angka');

        if (errors.length > 0)
            throw new AppError('Validasi gagal', 422, errors);

        const updated = await this.repository.update(id, {
            department_name: department_name?.trim(),
            location_id: location_id !== undefined
                ? (location_id ? Number(location_id) : null)
                : undefined,
        });

        if (!updated) throw new AppError('Gagal mengupdate Department', 500);
        return updated;
    }
}

module.exports = DepartmentService;