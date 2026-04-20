-- 组合加购时的「快照」，用于判断用户是否改动组合内 SKU/数量
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS bundle_manifest JSONB DEFAULT NULL;

COMMENT ON COLUMN cart_items.bundle_manifest IS '加购时的 { lines: [{sku_id, quantity}] }，与当前购物车对比决定是否保持组合活动价';
