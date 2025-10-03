# Supabase Database Setup Instructions

This document provides step-by-step instructions to set up the GPU Cloud platform database in Supabase.

## Prerequisites

1. Create a Supabase account at https://supabase.com
2. Create a new project in Supabase
3. Note down your project URL and anon key

## Environment Variables

Add these environment variables to your `.env.local` file:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Authentication Setup

1. Go to Authentication > Settings in your Supabase dashboard
2. Enable Google OAuth:
   - Go to Authentication > Providers
   - Enable Google provider
   - Add your Google OAuth client ID and secret
   - Set redirect URL: `https://your-project-ref.supabase.co/auth/v1/callback`

3. Enable GitHub OAuth:
   - Go to Authentication > Providers  
   - Enable GitHub provider
   - Add your GitHub OAuth app ID and secret
   - Set redirect URL: `https://your-project-ref.supabase.co/auth/v1/callback`

## Database Migration

Execute the following SQL migrations in order in your Supabase SQL editor:

### 1. Users Table (`001_create_users_table.sql`)
```sql
-- Copy and paste the content from /workspace/database/migrations/001_create_users_table.sql
```

### 2. Templates Table (`002_create_templates_table.sql`)
```sql
-- Copy and paste the content from /workspace/database/migrations/002_create_templates_table.sql
```

### 3. Instances Table (`003_create_instances_table.sql`)
```sql
-- Copy and paste the content from /workspace/database/migrations/003_create_instances_table.sql
```

### 4. Payments Table (`004_create_payments_table.sql`)
```sql
-- Copy and paste the content from /workspace/database/migrations/004_create_payments_table.sql
```

### 5. Instance Metrics Table (`005_create_instance_metrics_table.sql`)
```sql
-- Copy and paste the content from /workspace/database/migrations/005_create_instance_metrics_table.sql
```

### 6. Billing Records Table (`006_create_billing_records_table.sql`)
```sql
-- Copy and paste the content from /workspace/database/migrations/006_create_billing_records_table.sql
```

### 7. Indexes and Policies (`007_create_indexes_and_policies.sql`)
```sql
-- Copy and paste the content from /workspace/database/migrations/007_create_indexes_and_policies.sql
```

## Row Level Security (RLS)

The migrations automatically set up Row Level Security policies to ensure:

- Users can only access their own data
- Public templates are visible to all authenticated users
- Instance metrics are only accessible to instance owners
- Billing records are private to each user

## Database Functions

The setup includes several PostgreSQL functions for:

- Automatic user profile creation on signup
- Cost calculation for instances
- Credit management (add/deduct credits)
- Usage analytics and reporting
- Dashboard statistics
- Template search functionality

## Verification

After running all migrations, verify the setup by:

1. Checking that all tables are created in the Supabase dashboard
2. Confirming RLS policies are enabled
3. Testing authentication with Google/GitHub OAuth
4. Verifying that user profiles are automatically created on first login

## Sample Data

The migrations include sample templates for:
- PyTorch Deep Learning
- TensorFlow ML Studio  
- Jupyter Data Science
- CUDA Development
- Hugging Face Transformers
- Fast.ai Complete

## Maintenance

Set up periodic maintenance tasks:

1. **Metrics Cleanup**: Run `SELECT cleanup_old_metrics();` daily to remove metrics older than 30 days
2. **Dashboard Stats Refresh**: Run `SELECT refresh_dashboard_stats();` hourly for updated statistics
3. **Low Credit Monitoring**: Run `SELECT auto_stop_low_credit_instances();` every 15 minutes

## Security Notes

- All tables have Row Level Security enabled
- Users can only access their own data
- Authentication is handled by Supabase Auth
- Database functions use SECURITY DEFINER for controlled access
- Sensitive operations require proper authentication

## Troubleshooting

### Common Issues:

1. **RLS Policy Errors**: Ensure you're authenticated when testing queries
2. **Function Permissions**: Check that functions are created with SECURITY DEFINER
3. **OAuth Setup**: Verify redirect URLs match your Supabase project settings
4. **Environment Variables**: Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set correctly

### Testing Queries:

```sql
-- Test user creation
SELECT * FROM users LIMIT 5;

-- Test templates
SELECT * FROM templates WHERE is_public = true;

-- Test dashboard stats function
SELECT * FROM get_user_dashboard_stats('user-uuid-here');

-- Test template search
SELECT * FROM search_templates('pytorch');
```

This completes the database setup for the GPU Cloud platform.