import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class AnalyticsService {
  private tableReady = false;

  constructor(@InjectDataSource() private dataSource: DataSource) {}

  private async ensureTable() {
    if (this.tableReady) return;
    await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS visits (
        id BIGSERIAL PRIMARY KEY,
        visitor_id VARCHAR(64) NOT NULL,
        path VARCHAR(255) NOT NULL DEFAULT '/',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_visits_created_at ON visits (created_at)
    `);
    await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_visits_visitor_created_at ON visits (visitor_id, created_at)
    `);
    this.tableReady = true;
  }

  async trackVisit(visitorId: string, path = '/') {
    await this.ensureTable();
    const normalizedVisitorId = String(visitorId || '').trim().slice(0, 64);
    if (!normalizedVisitorId) {
      return { success: false };
    }
    const normalizedPath = String(path || '/').trim().slice(0, 255) || '/';
    await this.dataSource.query(
      `INSERT INTO visits (visitor_id, path) VALUES ($1, $2)`,
      [normalizedVisitorId, normalizedPath],
    );
    return { success: true };
  }

  async todayUv() {
    await this.ensureTable();
    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(now);
    dayEnd.setHours(23, 59, 59, 999);
    const rows = await this.dataSource.query(
      `
      SELECT COUNT(DISTINCT visitor_id)::int AS count
      FROM visits
      WHERE created_at >= $1 AND created_at <= $2
      `,
      [dayStart.toISOString(), dayEnd.toISOString()],
    );
    return Number(rows?.[0]?.count ?? 0);
  }
}

