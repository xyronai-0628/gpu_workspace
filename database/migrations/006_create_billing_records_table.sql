-- Create billing_records table for detailed usage tracking
CREATE TABLE IF NOT EXISTS billing_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  instance_id UUID NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
  hours_used DECIMAL(10,4) NOT NULL,
  cost DECIMAL(10,4) NOT NULL,
  billing_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
  billing_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS billing_records_user_id_idx ON billing_records(user_id);
CREATE INDEX IF NOT EXISTS billing_records_instance_id_idx ON billing_records(instance_id);
CREATE INDEX IF NOT EXISTS billing_records_period_idx ON billing_records(billing_period_start, billing_period_end);
CREATE INDEX IF NOT EXISTS billing_records_created_at_idx ON billing_records(created_at);

-- Enable Row Level Security
ALTER TABLE billing_records ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own billing records" ON billing_records
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert billing records" ON billing_records
  FOR INSERT WITH CHECK (true);

-- Create function to deduct credits from user account
CREATE OR REPLACE FUNCTION deduct_credits_from_user(
  p_user_id UUID,
  p_credits DECIMAL(10,2)
)
RETURNS BOOLEAN AS $$
DECLARE
  v_current_balance DECIMAL(10,2);
BEGIN
  -- Get current balance
  SELECT credits_balance INTO v_current_balance
  FROM users
  WHERE id = p_user_id;

  -- Check if user has sufficient credits
  IF v_current_balance < p_credits THEN
    RETURN FALSE;
  END IF;

  -- Deduct credits
  UPDATE users
  SET credits_balance = credits_balance - p_credits,
      updated_at = NOW()
  WHERE id = p_user_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to create billing record and deduct credits
CREATE OR REPLACE FUNCTION create_billing_record(
  p_user_id UUID,
  p_instance_id UUID,
  p_hours_used DECIMAL(10,4),
  p_cost DECIMAL(10,4),
  p_period_start TIMESTAMP WITH TIME ZONE,
  p_period_end TIMESTAMP WITH TIME ZONE
)
RETURNS BOOLEAN AS $$
BEGIN
  -- Create billing record
  INSERT INTO billing_records (
    user_id,
    instance_id,
    hours_used,
    cost,
    billing_period_start,
    billing_period_end
  ) VALUES (
    p_user_id,
    p_instance_id,
    p_hours_used,
    p_cost,
    p_period_start,
    p_period_end
  );

  -- Deduct credits from user account
  RETURN deduct_credits_from_user(p_user_id, p_cost);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get user's usage analytics
CREATE OR REPLACE FUNCTION get_user_usage_analytics(
  p_user_id UUID,
  p_days INTEGER DEFAULT 30
)
RETURNS TABLE (
  total_cost DECIMAL(10,2),
  total_hours DECIMAL(10,2),
  instance_count BIGINT,
  daily_costs JSONB,
  gpu_usage_by_type JSONB
) AS $$
BEGIN
  RETURN QUERY
  WITH daily_usage AS (
    SELECT 
      DATE(br.created_at) as usage_date,
      SUM(br.cost) as daily_cost
    FROM billing_records br
    WHERE br.user_id = p_user_id
      AND br.created_at >= NOW() - (p_days || ' days')::INTERVAL
    GROUP BY DATE(br.created_at)
    ORDER BY usage_date
  ),
  gpu_usage AS (
    SELECT 
      i.gpu_type,
      SUM(br.hours_used) as total_hours,
      SUM(br.cost) as total_cost
    FROM billing_records br
    JOIN instances i ON br.instance_id = i.id
    WHERE br.user_id = p_user_id
      AND br.created_at >= NOW() - (p_days || ' days')::INTERVAL
    GROUP BY i.gpu_type
  )
  SELECT 
    COALESCE(SUM(br.cost), 0)::DECIMAL(10,2) as total_cost,
    COALESCE(SUM(br.hours_used), 0)::DECIMAL(10,2) as total_hours,
    COUNT(DISTINCT br.instance_id) as instance_count,
    COALESCE(
      (SELECT jsonb_agg(
        jsonb_build_object(
          'date', usage_date,
          'cost', daily_cost
        )
      ) FROM daily_usage),
      '[]'::jsonb
    ) as daily_costs,
    COALESCE(
      (SELECT jsonb_agg(
        jsonb_build_object(
          'gpu_type', gpu_type,
          'hours', total_hours,
          'cost', total_cost
        )
      ) FROM gpu_usage),
      '[]'::jsonb
    ) as gpu_usage_by_type
  FROM billing_records br
  WHERE br.user_id = p_user_id
    AND br.created_at >= NOW() - (p_days || ' days')::INTERVAL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;