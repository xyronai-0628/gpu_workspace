# GPU Cloud MVP System Design

## Implementation Approach

We will implement a GPU cloud platform MVP with the following core components:

1. **Frontend (React/TypeScript + Shadcn-ui)** - User interface for instance management, monitoring, and billing
2. **Backend (FastAPI + SQLModel)** - RESTful API server handling business logic and external integrations  
3. **Database (Supabase)** - PostgreSQL with real-time capabilities for data persistence
4. **Payment Gateway (Razorpay)** - Indian payment processing for credits and subscriptions
5. **GPU Infrastructure (Runpod API)** - Third-party GPU instance provisioning and management
6. **Authentication System** - Phone OTP verification for Indian users

### Key Technical Decisions:
- **Credit-based billing** to simplify pricing for Indian market
- **Real-time monitoring** using Supabase subscriptions for live instance metrics
- **Template-based deployment** to accelerate AI/ML workload setup
- **Row-level security** in Supabase for multi-tenant data isolation
- **Webhook-based payment verification** for reliable transaction processing

## Main User-UI Interaction Patterns

1. **Authentication Flow**
   - User enters phone number → OTP sent → OTP verification → Account creation/login
   - Session management with JWT tokens

2. **Instance Management**
   - Browse template gallery → Select template → Configure instance specs → Deploy
   - Monitor running instances with real-time metrics
   - Start/stop/restart/delete instance operations

3. **Billing & Payments**
   - View credit balance → Add credits via Razorpay → Track usage analytics
   - Automatic deduction based on instance usage time

4. **Dashboard Experience**
   - Real-time overview of active instances, credit balance, and usage metrics
   - Quick actions for common operations

## Architecture

```plantuml
@startuml
!define RECTANGLE class

package "Frontend (React/TypeScript)" {
    [Authentication UI] as AuthUI
    [Dashboard] as Dashboard
    [Instance Management] as InstanceUI
    [Billing Interface] as BillingUI
    [Monitoring Dashboard] as MonitoringUI
}

package "Backend (FastAPI)" {
    [Auth Service] as AuthAPI
    [Instance Service] as InstanceAPI  
    [Payment Service] as PaymentAPI
    [Monitoring Service] as MonitoringAPI
    [Template Service] as TemplateAPI
}

package "Database (Supabase)" {
    [Users Table] as Users
    [Instances Table] as Instances
    [Templates Table] as Templates
    [Payments Table] as Payments
    [Metrics Table] as Metrics
    [Real-time Subscriptions] as Realtime
}

package "External Services" {
    [Razorpay API] as Razorpay
    [Runpod API] as Runpod
    [SMS Gateway] as SMS
}

AuthUI --> AuthAPI
Dashboard --> InstanceAPI
Dashboard --> MonitoringAPI
InstanceUI --> InstanceAPI
InstanceUI --> TemplateAPI
BillingUI --> PaymentAPI
MonitoringUI --> MonitoringAPI

AuthAPI --> Users
AuthAPI --> SMS
InstanceAPI --> Instances
InstanceAPI --> Runpod
PaymentAPI --> Payments
PaymentAPI --> Razorpay
MonitoringAPI --> Metrics
MonitoringAPI --> Realtime
TemplateAPI --> Templates

Realtime --> MonitoringUI : WebSocket
Razorpay --> PaymentAPI : Webhooks
Runpod --> MonitoringAPI : Instance Status
@enduml
```

## UI Navigation Flow

```plantuml
@startuml
[*] --> Landing
Landing --> Login : "Get Started"
Login --> OTPVerification : "Send OTP"
OTPVerification --> Dashboard : "Verify Success"
OTPVerification --> Login : "Retry"

state Dashboard {
    [*] --> Overview
    Overview --> Instances : "Manage Instances"
    Overview --> Billing : "Add Credits"
    Overview --> Monitoring : "View Analytics"
}

state Instances {
    [*] --> InstanceList
    InstanceList --> CreateInstance : "Create New"
    InstanceList --> InstanceDetails : "View Instance"
    CreateInstance --> TemplateGallery : "Choose Template"
    TemplateGallery --> InstanceConfig : "Select Template"
    InstanceConfig --> InstanceList : "Deploy Success"
    InstanceDetails --> InstanceList : "Back"
}

state Billing {
    [*] --> CreditBalance
    CreditBalance --> PaymentForm : "Add Credits"
    CreditBalance --> UsageHistory : "View Usage"
    PaymentForm --> CreditBalance : "Payment Success"
    UsageHistory --> CreditBalance : "Back"
}

Dashboard --> Landing : "Logout"
Instances --> Dashboard : "Dashboard"
Billing --> Dashboard : "Dashboard"
Monitoring --> Dashboard : "Dashboard"
@enduml
```

## Class Diagram

```plantuml
@startuml
interface IAuthService {
    +sendOTP(phoneNumber: string): Promise<boolean>
    +verifyOTP(phoneNumber: string, otp: string): Promise<AuthToken>
    +refreshToken(token: string): Promise<AuthToken>
}

interface IInstanceService {
    +createInstance(templateId: string, config: InstanceConfig): Promise<Instance>
    +getInstances(userId: string): Promise<Instance[]>
    +startInstance(instanceId: string): Promise<boolean>
    +stopInstance(instanceId: string): Promise<boolean>
    +deleteInstance(instanceId: string): Promise<boolean>
}

interface IPaymentService {
    +createPaymentOrder(amount: number, userId: string): Promise<PaymentOrder>
    +verifyPayment(paymentId: string, signature: string): Promise<boolean>
    +addCredits(userId: string, amount: number): Promise<boolean>
}

interface IMonitoringService {
    +getInstanceMetrics(instanceId: string): Promise<InstanceMetrics>
    +subscribeToMetrics(instanceId: string): Observable<InstanceMetrics>
    +getUserUsage(userId: string, period: DateRange): Promise<UsageReport>
}

class User {
    +id: string
    +phoneNumber: string
    +email?: string
    +credits: number
    +createdAt: Date
    +updatedAt: Date
}

class Instance {
    +id: string
    +userId: string
    +templateId: string
    +runpodId: string
    +name: string
    +status: InstanceStatus
    +gpuType: string
    +pricePerHour: number
    +createdAt: Date
    +startedAt?: Date
    +stoppedAt?: Date
}

class Template {
    +id: string
    +name: string
    +description: string
    +dockerImage: string
    +category: string
    +gpuTypes: string[]
    +basePrice: number
    +isActive: boolean
}

class Payment {
    +id: string
    +userId: string
    +razorpayOrderId: string
    +razorpayPaymentId?: string
    +amount: number
    +credits: number
    +status: PaymentStatus
    +createdAt: Date
}

class InstanceMetrics {
    +instanceId: string
    +cpuUsage: number
    +memoryUsage: number
    +gpuUsage: number
    +networkIn: number
    +networkOut: number
    +timestamp: Date
}

enum InstanceStatus {
    CREATING
    RUNNING
    STOPPED
    STOPPING
    STARTING
    FAILED
    DELETED
}

enum PaymentStatus {
    CREATED
    PAID
    FAILED
    REFUNDED
}

IAuthService ..> User
IInstanceService ..> Instance
IInstanceService ..> Template
IPaymentService ..> Payment
IMonitoringService ..> InstanceMetrics

User ||--o{ Instance : "owns"
User ||--o{ Payment : "makes"
Template ||--o{ Instance : "instantiates"
Instance ||--o{ InstanceMetrics : "generates"
@enduml
```

## Sequence Diagram

```plantuml
@startuml
actor User
participant "Frontend" as UI
participant "Auth API" as Auth
participant "Instance API" as InstanceAPI
participant "Payment API" as PaymentAPI
participant "Runpod API" as Runpod
participant "Razorpay API" as Razorpay
participant "Supabase" as DB

== Authentication Flow ==
User -> UI: Enter phone number
UI -> Auth: POST /auth/send-otp
    note right
        Input: {
            "phoneNumber": "+91XXXXXXXXXX"
        }
    end note
Auth -> DB: Store OTP session
Auth --> UI: OTP sent confirmation
    note right
        Output: {
            "success": true,
            "message": "OTP sent successfully"
        }
    end note

User -> UI: Enter OTP
UI -> Auth: POST /auth/verify-otp
    note right
        Input: {
            "phoneNumber": "+91XXXXXXXXXX",
            "otp": "123456"
        }
    end note
Auth -> DB: Verify OTP and create/update user
Auth --> UI: Return JWT token
    note right
        Output: {
            "accessToken": "jwt_token",
            "refreshToken": "refresh_token",
            "user": {
                "id": "uuid",
                "phoneNumber": "+91XXXXXXXXXX",
                "credits": 100.0
            }
        }
    end note

== Instance Creation Flow ==
User -> UI: Create new instance
UI -> InstanceAPI: POST /instances
    note right
        Input: {
            "templateId": "template_uuid",
            "name": "My ML Instance",
            "gpuType": "RTX4090",
            "config": {
                "memory": "16GB",
                "storage": "100GB"
            }
        }
    end note
InstanceAPI -> DB: Check user credits
InstanceAPI -> Runpod: Create instance
    note right
        Runpod API Call: {
            "name": "My ML Instance",
            "imageName": "pytorch/pytorch:latest",
            "gpuTypeId": "NVIDIA RTX 4090",
            "containerDiskInGb": 100
        }
    end note
Runpod --> InstanceAPI: Instance created
    note right
        Runpod Response: {
            "id": "runpod_instance_id",
            "status": "CREATING",
            "machineId": "machine_id"
        }
    end note
InstanceAPI -> DB: Save instance record
InstanceAPI --> UI: Instance creation success
    note right
        Output: {
            "instance": {
                "id": "uuid",
                "name": "My ML Instance",
                "status": "CREATING",
                "runpodId": "runpod_instance_id",
                "pricePerHour": 2.50
            }
        }
    end note

== Payment Flow ==
User -> UI: Add credits
UI -> PaymentAPI: POST /payments/create-order
    note right
        Input: {
            "amount": 1000,
            "currency": "INR"
        }
    end note
PaymentAPI -> Razorpay: Create payment order
Razorpay --> PaymentAPI: Order details
PaymentAPI -> DB: Save payment record
PaymentAPI --> UI: Payment order created
    note right
        Output: {
            "orderId": "razorpay_order_id",
            "amount": 1000,
            "currency": "INR",
            "key": "razorpay_key_id"
        }
    end note

User -> UI: Complete payment
UI -> Razorpay: Process payment
Razorpay -> PaymentAPI: POST /webhooks/razorpay
    note right
        Webhook Input: {
            "event": "payment.captured",
            "payload": {
                "payment": {
                    "entity": {
                        "id": "pay_xxxxx",
                        "order_id": "order_xxxxx",
                        "amount": 100000,
                        "status": "captured"
                    }
                }
            }
        }
    end note
PaymentAPI -> DB: Update payment and add credits
PaymentAPI --> Razorpay: Webhook acknowledged

== Real-time Monitoring ==
UI -> DB: Subscribe to instance metrics
    note right
        Supabase Subscription:
        table: "instance_metrics"
        filter: "instance_id=eq.uuid"
    end note
loop Every 30 seconds
    Runpod -> InstanceAPI: Instance status update
    InstanceAPI -> DB: Update metrics
    DB -> UI: Real-time metric update
        note right
            Real-time Data: {
                "instanceId": "uuid",
                "cpuUsage": 45.2,
                "memoryUsage": 78.5,
                "gpuUsage": 92.1,
                "status": "RUNNING"
            }
        end note
end
@enduml
```

## Database ER Diagram

```plantuml
@startuml
!define TABLE entity
!define PK <<PK>>
!define FK <<FK>>

TABLE "users" as users {
    * id : uuid PK
    --
    * phone_number : varchar(15)
    email : varchar(255)
    * credits : decimal(10,2)
    * created_at : timestamp
    * updated_at : timestamp
}

TABLE "instances" as instances {
    * id : uuid PK
    --
    * user_id : uuid FK
    * template_id : uuid FK
    * runpod_id : varchar(255)
    * name : varchar(255)
    * status : varchar(50)
    * gpu_type : varchar(100)
    * price_per_hour : decimal(8,4)
    * created_at : timestamp
    started_at : timestamp
    stopped_at : timestamp
}

TABLE "templates" as templates {
    * id : uuid PK
    --
    * name : varchar(255)
    * description : text
    * docker_image : varchar(500)
    * category : varchar(100)
    * gpu_types : text[]
    * base_price : decimal(8,4)
    * is_active : boolean
    * created_at : timestamp
}

TABLE "payments" as payments {
    * id : uuid PK
    --
    * user_id : uuid FK
    * razorpay_order_id : varchar(255)
    razorpay_payment_id : varchar(255)
    * amount : decimal(10,2)
    * credits : decimal(10,2)
    * status : varchar(50)
    * created_at : timestamp
    updated_at : timestamp
}

TABLE "instance_metrics" as metrics {
    * id : uuid PK
    --
    * instance_id : uuid FK
    * cpu_usage : decimal(5,2)
    * memory_usage : decimal(5,2)
    * gpu_usage : decimal(5,2)
    * network_in : bigint
    * network_out : bigint
    * timestamp : timestamp
}

TABLE "billing_records" as billing {
    * id : uuid PK
    --
    * user_id : uuid FK
    * instance_id : uuid FK
    * hours_used : decimal(10,4)
    * cost : decimal(10,4)
    * billing_period_start : timestamp
    * billing_period_end : timestamp
    * created_at : timestamp
}

users ||--o{ instances : "user_id"
users ||--o{ payments : "user_id"
users ||--o{ billing : "user_id"
templates ||--o{ instances : "template_id"
instances ||--o{ metrics : "instance_id"
instances ||--o{ billing : "instance_id"
@enduml
```

## Data Structures and Interfaces Overview

### Frontend Interfaces
- **AuthState**: Manages user authentication status and JWT tokens
- **InstanceState**: Handles instance lifecycle and real-time status updates  
- **PaymentState**: Manages credit balance and payment processing
- **MetricsState**: Real-time monitoring data and historical analytics

### Backend Services
- **AuthService**: Phone OTP verification and JWT token management
- **InstanceService**: GPU instance lifecycle management via Runpod API
- **PaymentService**: Razorpay integration for Indian payment processing
- **MonitoringService**: Real-time metrics collection and usage analytics
- **TemplateService**: AI/ML template management and deployment

### API Endpoints Structure
- `/auth/*` - Authentication and user management
- `/instances/*` - Instance CRUD operations and control
- `/templates/*` - Template gallery and management
- `/payments/*` - Payment processing and credit management
- `/monitoring/*` - Metrics and analytics endpoints
- `/webhooks/*` - External service webhook handlers

## Program Call Flow Overview

1. **User Authentication**: Phone OTP → JWT token generation → Session management
2. **Instance Deployment**: Template selection → Runpod API call → Database persistence → Real-time status updates
3. **Payment Processing**: Razorpay order creation → Payment completion → Credit addition via webhooks
4. **Real-time Monitoring**: Periodic metric collection → Supabase real-time subscriptions → Frontend updates
5. **Billing Calculation**: Usage tracking → Hourly cost calculation → Automatic credit deduction

## Unclear Aspects and Assumptions

1. **Runpod API Integration**: Assuming standard REST API with webhook support for status updates
2. **SMS Gateway**: Need to integrate with Indian SMS provider (e.g., Twilio, MSG91) for OTP delivery
3. **Credit Pricing**: Assuming ₹1 credit = ₹1 INR for simplicity in MVP
4. **Instance Auto-shutdown**: Need clarification on idle timeout policies to prevent credit drain
5. **Template Customization**: MVP includes basic template gallery; custom template builder can be added later
6. **Monitoring Frequency**: Assuming 30-second intervals for real-time metrics collection
7. **Payment Verification**: Implementing webhook-based verification for reliable payment processing
8. **Data Retention**: Need policy for metrics data retention (suggested 30 days for MVP)