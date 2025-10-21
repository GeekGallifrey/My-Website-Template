-- 完整数据库结构导出 (基于Supabase查询结果)
-- 生成时间: 2025-08-17

-- 1. 广告归因表
CREATE TABLE public.ads_attribution (
  id INT4 NOT NULL DEFAULT nextval('ads_attribution_id_seq'::regclass),
  session_id VARCHAR(255) NOT NULL,
  user_uuid VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ,
  utm_source VARCHAR(100),
  utm_medium VARCHAR(100),
  utm_campaign VARCHAR(200),
  utm_term VARCHAR(200),
  utm_content VARCHAR(200),
  gclid VARCHAR(255),
  landing_page TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address VARCHAR(45),
  is_converted BOOL NOT NULL DEFAULT false,
  conversion_type VARCHAR(50),
  conversion_value INT4,
  converted_at TIMESTAMPTZ,
  CONSTRAINT ads_attribution_pkey PRIMARY KEY (id),
  CONSTRAINT ads_attribution_session_id_key UNIQUE (session_id)
);

-- 2. 推介计划表
CREATE TABLE public.affiliates (
  id INT4 NOT NULL DEFAULT nextval('affiliates_id_seq'::regclass),
  user_uuid VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ,
  status VARCHAR(50) NOT NULL DEFAULT ''::character varying,
  invited_by VARCHAR(255) NOT NULL,
  paid_order_no VARCHAR(255) NOT NULL DEFAULT ''::character varying,
  paid_amount INT4 NOT NULL DEFAULT 0,
  reward_percent INT4 NOT NULL DEFAULT 0,
  reward_amount INT4 NOT NULL DEFAULT 0,
  CONSTRAINT affiliates_pkey PRIMARY KEY (id)
);

-- 3. API密钥表
CREATE TABLE public.apikeys (
  id INT4 NOT NULL DEFAULT nextval('apikeys_id_seq'::regclass),
  api_key VARCHAR(255) NOT NULL,
  title VARCHAR(100),
  user_uuid VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ,
  status VARCHAR(50),
  CONSTRAINT apikeys_pkey PRIMARY KEY (id),
  CONSTRAINT apikeys_api_key_key UNIQUE (api_key)
);

-- 4. 积分消费与图片关联表
CREATE TABLE public.credit_consumption_with_images (
  trans_no VARCHAR(255),
  credit_created_at TIMESTAMPTZ,
  user_uuid VARCHAR(255),
  trans_type VARCHAR(50),
  credits INT4,
  gen_id VARCHAR(255),
  prompt TEXT,
  model_id VARCHAR(100),
  image_status VARCHAR(50),
  result_url TEXT,
  display_url TEXT,
  image_created_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  credits_cost INT4,
  error_message TEXT
);

-- 5. 积分表
CREATE TABLE public.credits (
  id INT4 NOT NULL DEFAULT nextval('credits_id_seq'::regclass),
  trans_no VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ,
  user_uuid VARCHAR(255) NOT NULL,
  trans_type VARCHAR(50) NOT NULL,
  credits INT4 NOT NULL,
  order_no VARCHAR(255),
  expired_at TIMESTAMPTZ,
  gen_id VARCHAR(255) DEFAULT NULL::character varying,
  CONSTRAINT credits_pkey PRIMARY KEY (id),
  CONSTRAINT credits_trans_no_key UNIQUE (trans_no)
);

-- 6. 图片生成请求表
CREATE TABLE public.image_requests (
  id INT4 NOT NULL DEFAULT nextval('image_requests_id_seq'::regclass),
  gen_id VARCHAR(255) NOT NULL,
  user_uuid VARCHAR(255) NOT NULL,
  prompt TEXT NOT NULL,
  model_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  status VARCHAR(50) NOT NULL,
  result_url TEXT,
  display_url TEXT,
  priority INT4 DEFAULT 0,
  credits_cost INT4 NOT NULL DEFAULT 0,
  error_message TEXT,
  display_status VARCHAR(50) DEFAULT 'show'::character varying,
  task_id VARCHAR(255),
  uploaded_images TEXT,
  provider VARCHAR(50),
  attribution_session_id VARCHAR(255),
  CONSTRAINT image_requests_pkey PRIMARY KEY (id),
  CONSTRAINT image_requests_gen_id_key UNIQUE (gen_id)
);

-- 7. 订单表
CREATE TABLE public.orders (
  id INT4 NOT NULL DEFAULT nextval('orders_id_seq'::regclass),
  order_no VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ,
  user_uuid VARCHAR(255) NOT NULL DEFAULT ''::character varying,
  user_email VARCHAR(255) NOT NULL DEFAULT ''::character varying,
  amount INT4 NOT NULL,
  interval VARCHAR(50),
  expired_at TIMESTAMPTZ,
  status VARCHAR(50) NOT NULL,
  stripe_session_id VARCHAR(255),
  credits INT4 NOT NULL,
  currency VARCHAR(50),
  sub_id VARCHAR(255),
  sub_interval_count INT4,
  sub_cycle_anchor INT4,
  sub_period_end INT4,
  sub_period_start INT4,
  sub_times INT4,
  product_id VARCHAR(255),
  product_name VARCHAR(255),
  valid_months INT4,
  order_detail TEXT,
  paid_at TIMESTAMPTZ,
  paid_email VARCHAR(255),
  paid_detail TEXT,
  payment_method VARCHAR(255),
  dodo_session_id VARCHAR(255),
  attribution_session_id VARCHAR(255),
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_order_no_key UNIQUE (order_no)
);

-- 8. 文章表
CREATE TABLE public.posts (
  id INT4 NOT NULL DEFAULT nextval('posts_id_seq'::regclass),
  uuid VARCHAR(255) NOT NULL,
  slug VARCHAR(255),
  title VARCHAR(255),
  description TEXT,
  content TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  status VARCHAR(50),
  cover_url VARCHAR(255),
  author_name VARCHAR(255),
  author_avatar_url VARCHAR(255),
  locale VARCHAR(50),
  CONSTRAINT posts_pkey PRIMARY KEY (id),
  CONSTRAINT posts_uuid_key UNIQUE (uuid)
);

-- 9. 用户上传文件表
CREATE TABLE public.user_uploads (
  id INT4 NOT NULL DEFAULT nextval('user_uploads_id_seq'::regclass),
  upload_id VARCHAR(255) NOT NULL,
  user_uuid VARCHAR(255) NOT NULL,
  original_filename VARCHAR(500) NOT NULL,
  file_extension VARCHAR(10) NOT NULL,
  file_size INT8 NOT NULL,
  content_type VARCHAR(100) NOT NULL,
  storage_key VARCHAR(1000) NOT NULL,
  public_url TEXT NOT NULL,
  upload_status VARCHAR(20) NOT NULL DEFAULT 'pending'::character varying,
  upload_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ,
  metadata JSONB,
  CONSTRAINT user_uploads_pkey PRIMARY KEY (id),
  CONSTRAINT user_uploads_upload_id_key UNIQUE (upload_id)
);

-- 10. 用户表 (简化版，移除重复字段)
CREATE TABLE public.users (
  id INT4 NOT NULL DEFAULT nextval('users_id_seq'::regclass),
  uuid VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ,
  nickname VARCHAR(255),
  avatar_url VARCHAR(255),
  locale VARCHAR(50),
  signin_type VARCHAR(50),
  signin_ip VARCHAR(255),
  signin_provider VARCHAR(50),
  signin_openid VARCHAR(255),
  invite_code VARCHAR(255) NOT NULL DEFAULT ''::character varying,
  updated_at TIMESTAMPTZ,
  invited_by VARCHAR(255) NOT NULL DEFAULT ''::character varying,
  is_affiliate BOOL NOT NULL DEFAULT false,
  attribution_session_id VARCHAR(255),
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_uuid_key UNIQUE (uuid),
  CONSTRAINT users_email_signin_provider_key UNIQUE (email, signin_provider)
);

-- 外键约束
ALTER TABLE public.ads_attribution ADD CONSTRAINT fk_ads_attribution_user 
  FOREIGN KEY (user_uuid) REFERENCES users (uuid) ON DELETE SET NULL;

ALTER TABLE public.user_uploads ADD CONSTRAINT fk_user_uploads_user 
  FOREIGN KEY (user_uuid) REFERENCES users (uuid) ON DELETE CASCADE;

ALTER TABLE public.credits ADD CONSTRAINT fk_credits_image_request 
  FOREIGN KEY (gen_id) REFERENCES image_requests (gen_id) ON DELETE SET NULL;

ALTER TABLE public.users ADD CONSTRAINT fk_users_attribution 
  FOREIGN KEY (attribution_session_id) REFERENCES ads_attribution (session_id) ON DELETE SET NULL;

ALTER TABLE public.orders ADD CONSTRAINT fk_orders_attribution 
  FOREIGN KEY (attribution_session_id) REFERENCES ads_attribution (session_id) ON DELETE SET NULL;

ALTER TABLE public.image_requests ADD CONSTRAINT fk_image_requests_attribution 
  FOREIGN KEY (attribution_session_id) REFERENCES ads_attribution (session_id) ON DELETE SET NULL;

-- 索引
CREATE INDEX IF NOT EXISTS idx_ads_attribution_user_uuid ON public.ads_attribution (user_uuid);
CREATE INDEX IF NOT EXISTS idx_ads_attribution_gclid ON public.ads_attribution (gclid) WHERE gclid IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_ads_attribution_utm_source ON public.ads_attribution (utm_source);
CREATE INDEX IF NOT EXISTS idx_ads_attribution_utm_campaign ON public.ads_attribution (utm_campaign);
CREATE INDEX IF NOT EXISTS idx_ads_attribution_created_at ON public.ads_attribution (created_at);
CREATE INDEX IF NOT EXISTS idx_ads_attribution_is_converted ON public.ads_attribution (is_converted);

CREATE INDEX IF NOT EXISTS idx_user_uploads_user_uuid ON public.user_uploads (user_uuid);
CREATE INDEX IF NOT EXISTS idx_user_uploads_created_at ON public.user_uploads (created_at);
CREATE INDEX IF NOT EXISTS idx_user_uploads_status ON public.user_uploads (upload_status);
CREATE INDEX IF NOT EXISTS idx_user_uploads_storage_key ON public.user_uploads (storage_key);

CREATE INDEX IF NOT EXISTS idx_image_requests_uploaded_images ON public.image_requests (uploaded_images) WHERE uploaded_images IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_credits_gen_id ON public.credits (gen_id);
CREATE INDEX IF NOT EXISTS idx_credits_trans_type ON public.credits (trans_type);
CREATE INDEX IF NOT EXISTS idx_credits_created_at ON public.credits (created_at);

-- 数据库结构导出完成