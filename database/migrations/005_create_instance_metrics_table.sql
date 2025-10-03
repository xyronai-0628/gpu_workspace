-- Create instance_metrics table
CREATE TABLE IF NOT EXISTS instance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id UUID NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
  cpu_usage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  memory_usage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  gpu_usage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  gpu_memory_usage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  network_in BIGINT DEFAULT 0,
  network_out BIGINT DEFAULT 0,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS instance_metrics_instance_id_idx ON instance_metrics(instance_id);
CREATE INDEX IF NOT EXISTS instance_metrics_recorded_at_idx ON instance_metrics(recorded_at);
CREATE INDEX IF NOT EXISTS instance_metrics_instance_time_idx ON instance_metrics(instance_id, recorded_at);

-- Enable Row Level Security
ALTER TABLE instance_metrics ENABLE ROW LEVEL SECURITY;

-- Create policies - users can only see metrics for their own instances
CREATE POLICY "Users can view metrics for their own instances" ON instance_metrics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM instances 
      WHERE instances.id = instance_metrics.instance_id 
      AND instances.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert metrics" ON instance_metrics
  FOR INSERT WITH CHECK (true);

-- Create function to clean up old metrics (keep only last 30 days)
CREATE OR REPLACE FUNCTION cleanup_old_metrics()
RETURNS void AS $$
BEGIN
  DELETE FROM instance_metrics
  WHERE recorded_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get latest metrics for an instance
CREATE OR REPLACE FUNCTION get_latest_instance_metrics(p_instance_id UUID)
RETURNS TABLE (
  cpu_usage DECIMAL(5,2),
  memory_usage DECIMAL(5,2),
  gpu_usage DECIMAL(5,2),
  gpu_memory_usage DECIMAL(5,2),
  network_in BIGINT,
  network_out BIGINT,
  recorded_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.cpu_usage,
    m.memory_usage,
    m.gpu_usage,
    m.gpu_memory_usage,
    m.network_in,
    m.network_out,
    m.recorded_at
  FROM instance_metrics m
  WHERE m.instance_id = p_instance_id
  ORDER BY m.recorded_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get average metrics for an instance over a time period
CREATE OR REPLACE FUNCTION get_instance_metrics_average(
  p_instance_id UUID,
  p_hours INTEGER DEFAULT 24
)
RETURNS TABLE (
  avg_cpu_usage DECIMAL(5,2),
  avg_memory_usage DECIMAL(5,2),
  avg_gpu_usage DECIMAL(5,2),
  avg_gpu_memory_usage DECIMAL(5,2),
  total_network_in BIGINT,
  total_network_out BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ROUND(AVG(m.cpu_usage), 2)::DECIMAL(5,2) as avg_cpu_usage,
    ROUND(AVG(m.memory_usage), 2)::DECIMAL(5,2) as avg_memory_usage,
    ROUND(AVG(m.gpu_usage), 2)::DECIMAL(5,2) as avg_gpu_usage,
    ROUND(AVG(m.gpu_memory_usage), 2)::DECIMAL(5,2) as avg_gpu_memory_usage,
    SUM(m.network_in) as total_network_in,
    SUM(m.network_out) as total_network_out
  FROM instance_metrics m
  WHERE m.instance_id = p_instance_id
    AND m.recorded_at >= NOW() - (p_hours || ' hours')::INTERVAL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;