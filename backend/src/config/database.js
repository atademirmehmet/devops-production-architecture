const { Sequelize } = require('sequelize');

const databaseUrl = process.env.DATABASE_URL || 'postgres://bloguser:blogpass@localhost:5432/blogdb';

const sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    logging: false,
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    dialectOptions: {
        ssl: process.env.NODE_ENV === 'production' && process.env.DATABASE_SSL === 'true'
            ? { require: true, rejectUnauthorized: false }
            : false
    }
});

module.exports = { sequelize, Sequelize };
