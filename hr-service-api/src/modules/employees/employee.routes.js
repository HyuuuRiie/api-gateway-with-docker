const express = require('express');
const ctrl = require('./employee.controller');

const router = express.Router();

router.get('/', ctrl.index);
/* 
  #swagger.tags = ['Employee']
  #swagger.description = 'Mendapatkan daftar Employee beserta pagination.'
  #swagger.parameters['page'] = { in: 'query', type: 'integer' }
  #swagger.parameters['limit'] = { in: 'query', type: 'integer' }
  #swagger.parameters['search'] = { in: 'query', type: 'string' }
  #swagger.parameters['department_id'] = { in: 'query', type: 'integer' }
*/

router.get('/:id', ctrl.show);
/* 
  #swagger.tags = ['Employee']
  #swagger.description = 'Mendapatkan detail Employee, beserta relasi Department, Job, dan Dependents.'
*/

router.post('/', ctrl.store);
/* 
  #swagger.tags = ['Employee']
  #swagger.description = 'Menambahkan Employee baru.'
  #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
          first_name: "John",
          last_name: "Doe",
          email: "john.doe@example.com",
          phone_number: "515.123.4567",
          hire_date: "2026-07-20",
          job_id: 1,
          salary: 10000,
          department_id: 1,
          manager_id: null
      }
  }
*/

router.put('/:id', ctrl.update);
/* 
  #swagger.tags = ['Employee']
  #swagger.description = 'Mengupdate data Employee (Partial Update).'
  #swagger.parameters['body'] = {
      in: 'body',
      schema: {
          salary: 12000,
          department_id: 2
      }
  }
*/

router.delete('/:id', ctrl.destroy);
/* 
  #swagger.tags = ['Employee']
  #swagger.description = 'Menghapus data Employee.'
*/

module.exports = router;