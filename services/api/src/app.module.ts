import 'dotenv/config';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { AddressesModule } from './modules/addresses/addresses.module';
import { ArticlesModule } from './modules/articles/articles.module';
import { ProductsModule } from './modules/products/products.module';
import { CartModule } from './modules/cart/cart.module';
import { OrdersModule } from './modules/orders/orders.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { BannersModule } from './modules/banners/banners.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { CommentsModule } from './modules/comments/comments.module';

function boolFromEnv(value?: string): boolean {
  return ['1', 'true', 'yes', 'on'].includes((value || '').toLowerCase());
}

function resolveDbSsl() {
  if (!boolFromEnv(process.env.DB_SSL)) return false;
  return {
    // Neon/Render commonly require SSL with relaxed cert validation.
    rejectUnauthorized: boolFromEnv(process.env.DB_SSL_REJECT_UNAUTHORIZED),
  };
}

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres123',
      database: process.env.DB_NAME || 'lemon_planet',
      autoLoadEntities: true,
      synchronize: false,
      logging: process.env.NODE_ENV === 'development',
      ssl: resolveDbSsl(),
    }),
    AuthModule,
    UsersModule,
    AddressesModule,
    ArticlesModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    CategoriesModule,
    BannersModule,
    AnalyticsModule,
    RealtimeModule,
    CommentsModule,
  ],
})
export class AppModule {}
