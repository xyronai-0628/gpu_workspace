-- Create templates table
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  docker_image VARCHAR(500) NOT NULL,
  category VARCHAR(100) NOT NULL,
  gpu_types TEXT[] NOT NULL DEFAULT '{}',
  hourly_rates JSONB NOT NULL DEFAULT '{}',
  is_public BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS templates_category_idx ON templates(category);
CREATE INDEX IF NOT EXISTS templates_is_public_idx ON templates(is_public);
CREATE INDEX IF NOT EXISTS templates_is_active_idx ON templates(is_active);
CREATE INDEX IF NOT EXISTS templates_created_by_idx ON templates(created_by);

-- Enable Row Level Security
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Public templates are viewable by everyone" ON templates
  FOR SELECT USING (is_public = true AND is_active = true);

CREATE POLICY "Users can view their own templates" ON templates
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can create templates" ON templates
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own templates" ON templates
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own templates" ON templates
  FOR DELETE USING (auth.uid() = created_by);

-- Create trigger for updated_at
CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON templates
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Insert default templates
INSERT INTO templates (name, description, docker_image, category, gpu_types, hourly_rates, is_public, created_by) VALUES
('PyTorch Deep Learning', 'Pre-configured PyTorch environment with CUDA support for deep learning projects', 'pytorch/pytorch:2.1.0-cuda11.8-cudnn8-devel', 'pytorch', ARRAY['rtx3070', 'rtx3080', 'rtx3090', 'rtx4070', 'rtx4080', 'rtx4090', 'a100', 'h100'], '{"rtx3070": 0.5, "rtx3080": 0.7, "rtx3090": 1.2, "rtx4070": 0.8, "rtx4080": 1.5, "rtx4090": 2.0, "a100": 3.0, "h100": 5.0}', true, NULL),
('TensorFlow ML Studio', 'Complete TensorFlow environment with Jupyter notebooks and common ML libraries', 'tensorflow/tensorflow:2.13.0-gpu-jupyter', 'tensorflow', ARRAY['rtx3070', 'rtx3080', 'rtx3090', 'rtx4070', 'rtx4080', 'rtx4090', 'a100', 'h100'], '{"rtx3070": 0.5, "rtx3080": 0.7, "rtx3090": 1.2, "rtx4070": 0.8, "rtx4080": 1.5, "rtx4090": 2.0, "a100": 3.0, "h100": 5.0}', true, NULL),
('Jupyter Data Science', 'Jupyter notebook environment with pandas, numpy, scikit-learn, and visualization tools', 'jupyter/datascience-notebook:latest', 'jupyter', ARRAY['rtx3070', 'rtx3080', 'rtx3090', 'rtx4070', 'rtx4080', 'rtx4090'], '{"rtx3070": 0.4, "rtx3080": 0.6, "rtx3090": 1.0, "rtx4070": 0.7, "rtx4080": 1.3, "rtx4090": 1.8}', true, NULL),
('CUDA Development', 'CUDA development environment with nvcc compiler and development tools', 'nvidia/cuda:12.2-devel-ubuntu22.04', 'custom', ARRAY['rtx3070', 'rtx3080', 'rtx3090', 'rtx4070', 'rtx4080', 'rtx4090', 'a100', 'h100'], '{"rtx3070": 0.5, "rtx3080": 0.7, "rtx3090": 1.2, "rtx4070": 0.8, "rtx4080": 1.5, "rtx4090": 2.0, "a100": 3.0, "h100": 5.0}', true, NULL),
('Hugging Face Transformers', 'Pre-installed Hugging Face Transformers library with PyTorch for NLP tasks', 'huggingface/transformers-pytorch-gpu:latest', 'deep-learning', ARRAY['rtx3080', 'rtx3090', 'rtx4080', 'rtx4090', 'a100', 'h100'], '{"rtx3080": 0.7, "rtx3090": 1.2, "rtx4080": 1.5, "rtx4090": 2.0, "a100": 3.0, "h100": 5.0}', true, NULL),
('Fast.ai Complete', 'Fast.ai course environment with all dependencies and datasets pre-loaded', 'fastdotai/fastai:latest', 'data-science', ARRAY['rtx3070', 'rtx3080', 'rtx3090', 'rtx4070', 'rtx4080', 'rtx4090'], '{"rtx3070": 0.5, "rtx3080": 0.7, "rtx3090": 1.2, "rtx4070": 0.8, "rtx4080": 1.5, "rtx4090": 2.0}', true, NULL);