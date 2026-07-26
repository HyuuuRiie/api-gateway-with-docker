'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.sequelize.query(
      `CREATE TABLE account.permissions (
        permission_id   UUID          DEFAULT gen_random_uuid() NOT NULL,
        permission_code VARCHAR(100)  NOT NULL,   
        module          VARCHAR(50)   NOT NULL,   
        action  VARCHAR(50)   NOT NULL,   
        description VARCHAR(255),
        created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP NOT NULL,
        CONSTRAINT pk_permissions       PRIMARY KEY (permission_id),
        CONSTRAINT uq_permissions_code  UNIQUE (permission_code)
      );
    `
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`drop table account.permissions`);
  }
};
