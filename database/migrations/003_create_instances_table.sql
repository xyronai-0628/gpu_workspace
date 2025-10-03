-- Create instances table
CREATE TABLE IF NOT EXISTS instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES templates(id),
  runpod_instance_id VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  gpu_type VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'creating',
  hourly_rate DECIMAL(8,4) NOT NULL,
  total_cost DECIMAL(10,2) DEFAULT 0.00,
  started_at TIMESTAMP WITH TIME ZONE,
  stopped_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS instances_user_id_idx ON instances(user_id);
CREATE INDEX IF NOT EXISTS instances_template_id_idx ON instances(template_id);
CREATE INDEX IF NOT EXISTS instances_status_idx ON instances(status);
CREATE INDEX IF NOT EXISTS instances_runpod_id_idx ON instances(runpod_instance_id);
CREATE INDEX IF NOT EXISTS instances_created_at_idx ON instances(created_at);

-- Enable Row Level Security
ALTER TABLE instances ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own instances" ON instances
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own instances" ON instances
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own instances" ON instances
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own instances" ON instances
  FOR DELETE USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_instances_updated_at BEFORE UPDATE ON instances
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Create function to calculate instance cost
CREATE OR REPLACE FUNCTION calculate_instance_cost(
  p_instance_id UUID,
  p_end_time TIMESTAMP WITH TIME ZONE DEFAULT NULL
)
RETURNS DECIMAL(10,2) AS $$
DECLARE
  v_hourly_rate DECIMAL(8,4);
  v_started_at TIMESTAMP WITH TIME ZONE;
  v_end_time TIMESTAMP WITH TIME ZONE;
  v_hours DECIMAL(10,4);
  v_cost DECIMAL(10,2);
BEGIN
  -- Get instance details
  SELECT hourly_rate, started_at INTO v_hourly_rate, v_started_at
  FROM instances
  WHERE id = p_instance_id;

  -- If instance hasn't started, cost is 0
  IF v_started_at IS NULL THEN
    RETURN 0.00;
  END IF;

  -- Use provided end time or current time
  v_end_time := COALESCE(p_end_time, NOW());

  -- Calculate hours (minimum 1 minute billing)
  v_hours := GREATEST(
    EXTRACT(EPOCH FROM (v_end_time - v_started_at)) / 3600.0,
    1.0 / 60.0  -- Minimum 1 minute
  );

  -- Calculate cost
  v_cost := v_hourly_rate * v_hours;

  RETURN ROUND(v_cost, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update instance cost when stopped
CREATE OR REPLACE FUNCTION update_instance_cost_on_stop()
RETURNS TRIGGER AS $$
BEGIN
  -- Only update cost when status changes to stopped and we have a start time
  IF OLD.status != 'stopped' AND NEW.status = 'stopped' AND NEW.started_at IS NOT NULL THEN
    NEW.stopped_at := NOW();
    NEW.total_cost := calculate_instance_cost(NEW.id, NEW.stopped_at);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update cost when instance is stopped
CREATE TRIGGER update_cost_on_stop BEFORE UPDATE ON instances
  FOR EACH ROW EXECUTE PROCEDURE update_instance_cost_on_stop();