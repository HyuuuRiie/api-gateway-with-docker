'use strict';

    const argon2 = require('argon2');
    
    /** @type {import('sequelize-cli').Migration} */
    module.exports = {
      async up (queryInterface, Sequelize) {
    
        // Buat password hash menggunakan Argon2id
        const adminPasswordHash = await argon2.hash('admin123!', { type: argon2.argon2id });
        const userPasswordHash = await argon2.hash('user123!', { type: argon2.argon2id });
    
        // Insert data ke tabel 'users' di dalam schema 'account'
        await queryInterface.bulkInsert(
          { tableName: 'users', schema: 'account' }, // Target schema & table
          [
            {
              user_id: Sequelize.literal('gen_random_uuid()'), // Postgres akan generate UUID untuk userid 
              username: 'superadmin',
              email: 'admin@code.id',
              password_hash: adminPasswordHash,
              full_name: 'Super Administrator',
              phone_number: '081234567890',
              is_active: true,
              is_email_verified: true,
              email_verified_at: new Date(),
              failed_attempts: 0,
              created_at: new Date(),
              updated_at: new Date()
            },
            {
              user_id: Sequelize.literal('gen_random_uuid()'),
              username: 'kangdian',
              email: 'kangdian@code.id',
              password_hash: userPasswordHash,
              full_name: 'Kang Dian',
              phone_number: '089876543210',
              is_active: true,
              is_email_verified: false, 
              failed_attempts: 0,
              created_at: new Date(),
              updated_at: new Date()
            }
          ], 
          {}
        );
      },
    
      async down (queryInterface, Sequelize) {
        // Untuk rollback seed: hapus data mockup
        await queryInterface.bulkDelete(
          { tableName: 'users', schema: 'account' }, 
          {
            username: {
              [Sequelize.Op.in]: ['superadmin', 'kangdian']
            }
          }, 
          {}
        );
      }
    };