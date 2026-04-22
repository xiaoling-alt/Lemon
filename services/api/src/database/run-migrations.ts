/**
 * 运行数据库迁移
 * 运行: pnpm migration:run
 */
import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import { DataSource } from 'typeorm';

const migrationsDir = path.join(__dirname, '../../../../infra/postgres/migrations');

async function runMigrations() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres123',
    database: process.env.DB_NAME || 'lemon_planet',
  });

  await dataSource.initialize();
  console.log('✅ 数据库连接成功');

  const files = ['001_initial_schema.sql', '002_cart_price_mode.sql', '003_cart_bundle_manifest.sql', '004_comments.sql'];
  for (const name of files) {
    const migrationPath = path.join(migrationsDir, name);
    if (!fs.existsSync(migrationPath)) {
      console.warn(`⚠️ 跳过不存在的迁移: ${name}`);
      continue;
    }
    console.log(`→ 执行 ${name}`);
    const sql = fs.readFileSync(migrationPath, 'utf-8');
    await dataSource.query(sql);
  }

  await dataSource.destroy();
  console.log('\n🎉 迁移完成！');
}

runMigrations().catch(console.error);
