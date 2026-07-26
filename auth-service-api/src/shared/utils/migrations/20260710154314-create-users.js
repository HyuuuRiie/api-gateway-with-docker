'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Memastikan schema 'account' sudah ada terlebih dahulu sebelum membuat tabel
    await queryInterface.createSchema('account').catch(() => {
      // Catch digunakan jika schema 'account' sudah dibuat oleh migration lain agar tidak error
    });

    // 2. Membuat tabel users di dalam schema account
    await queryInterface.createTable(
      { tableName: 'users', schema: 'account' },
      {
        user_id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal('gen_random_uuid()'),
          allowNull: false,
          primaryKey: true,
        },
        username: {
          type: Sequelize.STRING(100),
          allowNull: false,
          unique: true,
        },
        email: {
          type: Sequelize.STRING(150),
          allowNull: false,
          unique: true,
        },
        password_hash: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        full_name: {
          type: Sequelize.STRING(200),
          allowNull: true,
        },
        phone_number: {
          type: Sequelize.STRING(20),
          allowNull: true,
        },
        profile_picture_url: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        is_active: {
          type: Sequelize.BOOLEAN,
          defaultValue: false,
          allowNull: false,
        },
        is_email_verified: {
          type: Sequelize.BOOLEAN,
          defaultValue: false,
          allowNull: false,
        },
        email_verified_at: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        failed_attempts: {
          type: Sequelize.INTEGER,
          defaultValue: 0,
          allowNull: false,
        },
        locked_until: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        last_login_at: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        last_login_ip: {
          type: Sequelize.STRING(45),
          allowNull: true,
        },
        password_reset_token: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        password_reset_expires: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        created_at: {
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          allowNull: false,
        },
        updated_at: {
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          allowNull: false,
        },
        deleted_at: {
          type: Sequelize.DATE,
          allowNull: true,
        },
      }
    );

    // 3. Menambahkan CHECK Constraint untuk failed_attempts >= 0
    await queryInterface.addConstraint(
      { tableName: 'users', schema: 'account' },
      {
        type: 'check',
        name: 'ck_users_attempts',
        fields: ['failed_attempts'],
        where: {
          failed_attempts: {
            [Sequelize.Op.gte]: 0
          }
        }
      }
    );
  },

  async down(queryInterface, Sequelize) {
    // Menghapus tabel users dari schema account jika melakukan rollback
    await queryInterface.dropTable({ tableName: 'users', schema: 'account' });
  }
};