-- 购物车：组合按原价计价、分组展示（服务端持久化）
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS price_mode VARCHAR(20) NOT NULL DEFAULT 'sale';
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS bundle_group_id VARCHAR(64) DEFAULT NULL;
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS bundle_title VARCHAR(200) DEFAULT NULL;

COMMENT ON COLUMN cart_items.price_mode IS 'sale=活动价 sale_price；list=原价 price（热销组合）';
COMMENT ON COLUMN cart_items.bundle_group_id IS '同一笔组合加购共用 UUID，便于前端分组';
COMMENT ON COLUMN cart_items.bundle_title IS '组合展示标题';
