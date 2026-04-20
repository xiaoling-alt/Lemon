import { Body, Controller, Get, Post } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Post('visit')
  async trackVisit(@Body() dto: { visitor_id?: string; path?: string }) {
    return this.analyticsService.trackVisit(dto?.visitor_id || '', dto?.path || '/');
  }

  @Get('uv/today')
  async todayUv() {
    const todayUv = await this.analyticsService.todayUv();
    return { todayUv };
  }
}

