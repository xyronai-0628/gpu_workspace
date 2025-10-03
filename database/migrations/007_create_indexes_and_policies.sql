-- Additional indexes for performance optimization

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS instances_user_status_idx ON instances(user_id, status);
CREATE INDEX IF NOT EXISTS instances_user_created_idx ON instances(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS payments_user_status_idx ON payments(user_id, status);
CREATE INDEX IF NOT EXISTS billing_records_user_period_idx ON billing_records(user_id, billing_period_start DESC);

-- Partial indexes for active/running instances
CREATE INDEX IF NOT EXISTS instances_running_idx ON instances(user_id, created_at DESC) 
  WHERE status = 'running';
CREATE INDEX IF NOT EXISTS instances_active_idx ON instances(user_id, created_at DESC) 
  WHERE status IN ('running', 'starting', 'creating');

-- Index for template search
CREATE INDEX IF NOT EXISTS templates_search_idx ON templates 
  USING gin(to_tsvector('english', name || ' ' || description))
  WHERE is_public = true AND is_active = true;

-- Create function for full-text search on templates
CREATE OR REPLACE FUNCTION search_templates(search_query TEXT)
RETURNS TABLE (
  id UUID,
  name VARCHAR(255),
  description TEXT,
  category VARCHAR(100),
  gpu_types TEXT[],
  hourly_rates JSONB,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.id,
    t.name,
    t.description,
    t.category,
    t.gpu_types,
    t.hourly_rates,
    ts_rank(to_tsvector('english', t.name || ' ' || t.description), plainto_tsquery('english', search_query)) as rank
  FROM templates t
  WHERE t.is_public = true 
    AND t.is_active = true
    AND to_tsvector('english', t.name || ' ' || t.description) @@ plainto_tsquery('english', search_query)
  ORDER BY rank DESC, t.name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create materialized view for dashboard statistics
CREATE MATERIALIZED VIEW IF NOT EXISTS user_dashboard_stats AS
SELECT 
  u.id as user_id,
  u.credits_balance,
  COALESCE(instance_stats.total_instances, 0) as total_instances,
  COALESCE(instance_stats.running_instances, 0) as running_instances,
  COALESCE(billing_stats.total_spent, 0) as total_spent,
  COALESCE(billing_stats.monthly_usage, 0) as monthly_usage
FROM users u
LEFT JOIN (
  SELECT 
    user_id,
    COUNT(*) as total_instances,
    COUNT(*) FILTER (WHERE status = 'running') as running_instances
  FROM instances
  GROUP BY user_id
) instance_stats ON u.id = instance_stats.user_id
LEFT JOIN (
  SELECT 
    user_id,
    SUM(cost) as total_spent,
    SUM(cost) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE)) as monthly_usage
  FROM billing_records
  GROUP BY user_id
) billing_stats ON u.id = billing_stats.user_id;

-- Create unique index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS user_dashboard_stats_user_id_idx 
  ON user_dashboard_stats(user_id);

-- Create function to refresh dashboard stats
CREATE OR REPLACE FUNCTION refresh_dashboard_stats()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY user_dashboard_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get dashboard stats for a user
CREATE OR REPLACE FUNCTION get_user_dashboard_stats(p_user_id UUID)
RETURNS TABLE (
  total_instances BIGINT,
  running_instances BIGINT,
  total_spent DECIMAL(10,2),
  credits_remaining DECIMAL(10,2),
  monthly_usage DECIMAL(10,2)
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(uds.total_instances, 0) as total_instances,
    COALESCE(uds.running_instances, 0) as running_instances,
    COALESCE(uds.total_spent, 0)::DECIMAL(10,2) as total_spent,
    COALESCE(uds.credits_balance, 0)::DECIMAL(10,2) as credits_remaining,
    COALESCE(uds.monthly_usage, 0)::DECIMAL(10,2) as monthly_usage
  FROM user_dashboard_stats uds
  WHERE uds.user_id = p_user_id
  UNION ALL
  SELECT 0, 0, 0.00, 0.00, 0.00
  WHERE NOT EXISTS (SELECT 1 FROM user_dashboard_stats WHERE user_id = p_user_id)
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check user credit balance before instance creation
CREATE OR REPLACE FUNCTION check_user_credits(
  p_user_id UUID,
  p_required_credits DECIMAL(10,2) DEFAULT 10.00
)
RETURNS BOOLEAN AS $$
DECLARE
  v_balance DECIMAL(10,2);
BEGIN
  SELECT credits_balance INTO v_balance
  FROM users
  WHERE id = p_user_id;

  RETURN COALESCE(v_balance, 0) >= p_required_credits;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to validate instance creation
CREATE OR REPLACE FUNCTION validate_instance_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_instance_count INTEGER;
  v_max_instances INTEGER := 10; -- Maximum instances per user
BEGIN
  -- Check if user has sufficient credits
  IF NOT check_user_credits(NEW.user_id, 10.00) THEN
    RAISE EXCEPTION 'Insufficient credits. Minimum 10 credits required.';
  END IF;

  -- Check instance limit
  SELECT COUNT(*) INTO v_user_instance_count
  FROM instances
  WHERE user_id = NEW.user_id
    AND status NOT IN ('terminated', 'error');

  IF v_user_instance_count >= v_max_instances THEN
    RAISE EXCEPTION 'Maximum instance limit reached. You can have up to % active instances.', v_max_instances;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to validate instance creation
CREATE TRIGGER validate_instance_creation_trigger
  BEFORE INSERT ON instances
  FOR EACH ROW EXECUTE PROCEDURE validate_instance_creation();

-- Create function to automatically stop instances when credits are low
CREATE OR REPLACE FUNCTION auto_stop_low_credit_instances()
RETURNS void AS $$
BEGIN
  -- Stop running instances for users with less than 5 credits
  UPDATE instances
  SET status = 'stopped',
      stopped_at = NOW(),
      updated_at = NOW()
  WHERE status = 'running'
    AND user_id IN (
      SELECT id FROM users WHERE credits_balance < 5.00
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;