-- 切换到短信验证码登录：phone 作为唯一登录标识
-- 1. 移除 JWT 时代的 refresh_tokens 表
DROP TABLE IF EXISTS refresh_tokens;

-- 2. users 表重构：删除 email/password，新增 phone
ALTER TABLE users DROP COLUMN IF EXISTS email;
ALTER TABLE users DROP COLUMN IF EXISTS password;
ALTER TABLE users ADD COLUMN phone TEXT;

-- username 不再要求唯一（作为显示名，默认取手机号后 4 位）
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_key;

-- 清理旧数据（开发期无有效手机号）后收紧约束
DELETE FROM users WHERE phone IS NULL;
ALTER TABLE users ALTER COLUMN phone SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_phone ON users(phone);
