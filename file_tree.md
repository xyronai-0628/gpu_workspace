# GPU Cloud MVP - File Structure Overview

## Project Root Structure
```
gpu-cloud-mvp/
├── frontend/                        # React/TypeScript frontend
├── backend/                         # FastAPI backend
├── database/                        # Supabase migrations and functions
├── docs/                           # Documentation
├── deployment/                      # Kubernetes and Terraform configs
├── docker-compose.yml              # Local development setup
├── .env.example                    # Environment variables template
└── README.md                       # Project overview
```

## Frontend Structure (React/TypeScript + Shadcn-ui)
```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/                     # Shadcn-ui base components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── toast.tsx
│   │   │   └── spinner.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx          # Main navigation with auth state
│   │   │   ├── Sidebar.tsx         # Dashboard sidebar navigation
│   │   │   └── Footer.tsx          # Footer component
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx       # Phone number input form
│   │   │   ├── OTPVerification.tsx # OTP input and verification
│   │   │   └── ProtectedRoute.tsx  # Route protection wrapper
│   │   ├── instances/
│   │   │   ├── InstanceCard.tsx    # Instance overview card
│   │   │   ├── CreateInstanceWizard.tsx # Multi-step instance creation
│   │   │   ├── InstanceDetails.tsx # Detailed instance view
│   │   │   ├── InstanceMetrics.tsx # Real-time monitoring display
│   │   │   └── InstanceActions.tsx # Start/stop/restart controls
│   │   ├── templates/
│   │   │   ├── TemplateGallery.tsx # Template browsing interface
│   │   │   ├── TemplateCard.tsx    # Individual template card
│   │   │   └── TemplateDetails.tsx # Template information modal
│   │   ├── billing/
│   │   │   ├── CreditBalance.tsx   # Current credit display
│   │   │   ├── PaymentForm.tsx     # Razorpay payment integration
│   │   │   ├── PaymentHistory.tsx  # Transaction history
│   │   │   └── UsageAnalytics.tsx  # Usage breakdown charts
│   │   └── common/
│   │       ├── LoadingSpinner.tsx  # Loading state component
│   │       ├── ErrorBoundary.tsx   # Error handling wrapper
│   │       └── ConfirmDialog.tsx   # Confirmation modal
│   ├── pages/
│   │   ├── Index.tsx               # Landing page
│   │   ├── Dashboard.tsx           # Main dashboard
│   │   ├── Instances.tsx           # Instance management page
│   │   ├── Templates.tsx           # Template gallery page
│   │   ├── Billing.tsx             # Billing and payments page
│   │   └── Profile.tsx             # User profile settings
│   ├── hooks/
│   │   ├── useAuth.ts              # Authentication state management
│   │   ├── useInstances.ts         # Instance data and operations
│   │   ├── usePayments.ts          # Payment processing hooks
│   │   ├── useTemplates.ts         # Template data management
│   │   ├── useMetrics.ts           # Real-time metrics hooks
│   │   └── useSupabase.ts          # Supabase client hooks
│   ├── services/
│   │   ├── api/
│   │   │   ├── auth.ts             # Authentication API calls
│   │   │   ├── instances.ts        # Instance management API
│   │   │   ├── payments.ts         # Payment processing API
│   │   │   ├── templates.ts        # Template management API
│   │   │   └── monitoring.ts       # Metrics API calls
│   │   ├── supabase/
│   │   │   ├── client.ts           # Supabase client configuration
│   │   │   ├── auth.ts             # Supabase auth methods
│   │   │   ├── database.ts         # Database operations
│   │   │   └── realtime.ts         # Real-time subscriptions
│   │   └── razorpay/
│   │       ├── client.ts           # Razorpay client setup
│   │       └── payments.ts         # Payment processing
│   ├── utils/
│   │   ├── constants.ts            # App constants
│   │   ├── helpers.ts              # Utility functions
│   │   ├── formatters.ts           # Data formatting utilities
│   │   ├── validators.ts           # Form validation
│   │   └── types.ts                # TypeScript type definitions
│   ├── styles/
│   │   ├── globals.css             # Global styles and Tailwind
│   │   └── components.css          # Component-specific styles
│   └── lib/
│       ├── utils.ts                # Shadcn-ui utilities
│       └── validations.ts          # Zod validation schemas
├── public/
│   ├── favicon.ico
│   └── images/
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── vite.config.ts                  # Vite build configuration
└── playwright.config.ts            # E2E testing configuration
```

## Backend Structure (FastAPI + SQLModel)
```
backend/
├── app/
│   ├── main.py                     # FastAPI application entry point
│   ├── config.py                   # Configuration and environment variables
│   ├── dependencies.py             # Dependency injection setup
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py                 # Authentication endpoints
│   │   ├── instances.py            # Instance management endpoints
│   │   ├── payments.py             # Payment processing endpoints
│   │   ├── templates.py            # Template management endpoints
│   │   ├── monitoring.py           # Metrics endpoints
│   │   └── webhooks.py             # External service webhooks
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py                 # User SQLModel definitions
│   │   ├── instance.py             # Instance SQLModel definitions
│   │   ├── template.py             # Template SQLModel definitions
│   │   ├── payment.py              # Payment SQLModel definitions
│   │   ├── metrics.py              # Metrics SQLModel definitions
│   │   └── base.py                 # Base model configurations
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth_service.py         # Authentication business logic
│   │   ├── instance_service.py     # Instance management logic
│   │   ├── payment_service.py      # Payment processing logic
│   │   ├── template_service.py     # Template management logic
│   │   ├── monitoring_service.py   # Monitoring logic
│   │   ├── runpod_service.py       # Runpod API integration
│   │   ├── supabase_service.py     # Supabase operations
│   │   └── razorpay_service.py     # Razorpay integration
│   ├── core/
│   │   ├── __init__.py
│   │   ├── security.py             # JWT and password handling
│   │   ├── database.py             # Database connection setup
│   │   ├── exceptions.py           # Custom exception classes
│   │   └── middleware.py           # Custom middleware
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── user.py                 # User Pydantic schemas
│   │   ├── instance.py             # Instance schemas
│   │   ├── template.py             # Template schemas
│   │   ├── payment.py              # Payment schemas
│   │   └── monitoring.py           # Monitoring schemas
│   └── utils/
│       ├── __init__.py
│       ├── helpers.py              # Utility functions
│       ├── validators.py           # Data validation utilities
│       └── formatters.py           # Data formatting utilities
├── alembic/                        # Database migrations
│   ├── versions/
│   ├── env.py
│   └── alembic.ini
├── tests/
│   ├── __init__.py
│   ├── test_auth.py               # Authentication tests
│   ├── test_instances.py          # Instance management tests
│   ├── test_payments.py           # Payment processing tests
│   └── test_monitoring.py         # Monitoring tests
├── requirements.txt               # Python dependencies
├── Dockerfile                     # Docker configuration
└── .env.example                   # Environment variables template
```

## Database Structure (Supabase)
```
database/
├── migrations/
│   ├── 001_create_users_table.sql
│   ├── 002_create_instances_table.sql
│   ├── 003_create_templates_table.sql
│   ├── 004_create_payments_table.sql
│   ├── 005_create_metrics_table.sql
│   ├── 006_create_billing_table.sql
│   ├── 007_create_indexes.sql
│   └── 008_create_policies.sql
├── functions/
│   ├── calculate_instance_cost.sql  # Cost calculation function
│   ├── update_user_credits.sql      # Credit management function
│   └── cleanup_old_metrics.sql      # Data retention function
├── policies/
│   ├── user_policies.sql           # Row-level security for users
│   ├── instance_policies.sql       # Instance access policies
│   ├── payment_policies.sql        # Payment data security
│   └── metrics_policies.sql        # Metrics access control
└── triggers/
    ├── update_timestamps.sql       # Automatic timestamp updates
    └── audit_trail.sql             # Audit logging triggers
```

## Deployment Structure
```
deployment/
├── kubernetes/
│   ├── namespace.yaml
│   ├── frontend-deployment.yaml
│   ├── backend-deployment.yaml
│   ├── ingress.yaml
│   └── secrets.yaml
├── terraform/
│   ├── main.tf                     # Infrastructure as code
│   ├── variables.tf
│   ├── outputs.tf
│   └── providers.tf
└── scripts/
    ├── build.sh                    # Build automation script
    ├── deploy.sh                   # Deployment automation
    └── backup.sh                   # Database backup script
```

## Configuration Files
```
├── .env.example                    # Environment variables template
├── docker-compose.yml              # Local development setup
├── docker-compose.prod.yml         # Production Docker setup
└── nginx.conf                      # Nginx configuration for production
```

## Key Design Principles Applied

1. **Separation of Concerns**: Clear separation between frontend components, backend services, and database operations
2. **Modular Architecture**: Each feature (auth, instances, payments) has its own module with consistent structure
3. **Type Safety**: TypeScript throughout frontend with proper type definitions
4. **API-First Design**: RESTful API design with clear request/response schemas
5. **Real-time Capabilities**: Supabase real-time subscriptions for live updates
6. **Security**: Row-level security policies and JWT-based authentication
7. **Scalability**: Microservice-ready structure with clear service boundaries
8. **Testing**: Comprehensive test coverage for critical business logic
9. **DevOps Ready**: Docker, Kubernetes, and Terraform configurations for deployment
10. **Documentation**: Clear documentation structure for API, deployment, and user guides