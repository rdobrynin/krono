import { DataSource, DataSourceOptions } from 'typeorm';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: `postgres`,
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'postgres',
  entities: ['dist/**/modules/**/*.entity.js'],
  migrations: ['dist/**/migrations/*.js'],
  synchronize: false,
  logging: true,
};

export default new DataSource(dataSourceOptions);
