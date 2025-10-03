# Supabase OAuth Authentication System Design

## Implementation Approach

We will replace the existing mobile OTP authentication with a clean Supabase OAuth system supporting only Google and GitHub providers.

### Key Requirements:
1. **Remove all mobile OTP code** - Complete elimination of phone-based authentication
2. **Implement Google OAuth** - Primary authentication method
3. **Implement GitHub OAuth** - Secondary authentication method  
4. **Session persistence** - Automatic login state management
5. **Route protection** - Secure dashboard access
6. **Clean UI/UX** - Professional login interface

### Technology Stack:
- **Frontend**: React + TypeScript + Tailwind CSS
- **Authentication**: Supabase Auth with OAuth providers
- **State Management**: React Context + Custom hooks
- **Routing**: React Router with protected routes

## User & UI Interaction Patterns

### Authentication Flow:
1. **Landing Page** → User clicks "Get Started" → Redirects to Login
2. **Login Page** → User sees Google/GitHub buttons only
3. **OAuth Selection** → User clicks provider → Supabase OAuth popup
4. **Authentication** → Provider authenticates → Redirect to Dashboard
5. **Session Management** → Auto-login on return visits
6. **Logout** → Clear session → Redirect to landing page

### UI Components:
- Clean login form with provider buttons
- Loading states during authentication
- Error handling with user-friendly messages
- Responsive design for all devices

## System Architecture

```plantuml
@startuml
package "Frontend Application" {
  [Login Page] as login
  [Dashboard] as dashboard
  [Auth Context] as context
  [Protected Routes] as routes
}

package "Supabase Backend" {
  [Auth Service] as auth
  [OAuth Providers] as oauth
  [Session Management] as session
}

package "External Providers" {
  [Google OAuth] as google
  [GitHub OAuth] as github
}

login --> context : "signInWithGoogle()"
login --> context : "signInWithGitHub()"
context --> auth : "OAuth Request"
auth --> oauth : "Provider Selection"
oauth --> google : "Google Auth"
oauth --> github : "GitHub Auth"
google --> session : "User Session"
github --> session : "User Session"
session --> context : "Auth State"
context --> routes : "User Status"
routes --> dashboard : "Authenticated"
routes --> login : "Unauthenticated"
@enduml
```

## Class Diagram

```plantuml
@startuml
interface IAuthService {
  +signInWithGoogle(): Promise<boolean>
  +signInWithGitHub(): Promise<boolean>
  +signOut(): Promise<void>
  +getCurrentUser(): Promise<User | null>
  +onAuthStateChange(callback: Function): Subscription
}

class AuthContext {
  +user: User | null
  +loading: boolean
  +error: string | null
  +signInWithGoogle(): Promise<boolean>
  +signInWithGitHub(): Promise<boolean>
  +logout(): Promise<void>
  +clearError(): void
}

class useAuth {
  -state: AuthState
  +signInWithGoogle(): Promise<boolean>
  +signInWithGitHub(): Promise<boolean>
  +logout(): Promise<void>
  +clearError(): void
  -setError(error: string): void
  -setUser(user: User): void
}

class ProtectedRoute {
  +children: ReactNode
  +render(): JSX.Element
  -checkAuthentication(): boolean
}

class LoginForm {
  +onGoogleSignIn(): void
  +onGitHubSignIn(): void
  +render(): JSX.Element
  -handleError(error: string): void
}

class SupabaseClient {
  +auth: AuthClient
  +signInWithOAuth(provider: string): Promise<AuthResponse>
  +signOut(): Promise<void>
  +getSession(): Promise<Session>
  +onAuthStateChange(callback: Function): Subscription
}

IAuthService <|.. SupabaseClient
AuthContext --> useAuth
LoginForm --> AuthContext
ProtectedRoute --> AuthContext
useAuth --> SupabaseClient
@enduml
```

## Sequence Diagram

```plantuml
@startuml
actor User
participant "Login Page" as LP
participant "Auth Context" as AC
participant "Supabase Client" as SC
participant "OAuth Provider" as OP
participant "Dashboard" as DB

User -> LP: Click "Sign in with Google"
LP -> AC: signInWithGoogle()
AC -> SC: signInWithOAuth({provider: 'google'})
    note right
        Input: {
            "provider": "google",
            "options": {
                "redirectTo": "/dashboard"
            }
        }
    end note
SC -> OP: Redirect to Google OAuth
OP -> User: Google login form
User -> OP: Enter credentials
OP -> SC: Authorization code
SC -> AC: Auth state change
    note right
        Output: {
            "user": {
                "id": "uuid",
                "email": "user@gmail.com",
                "user_metadata": {...}
            },
            "session": {...}
        }
    end note
AC -> LP: Update auth state
LP -> DB: Redirect to dashboard
DB -> User: Display authenticated content

== Session Persistence ==
User -> LP: Return visit
LP -> AC: Check auth state
AC -> SC: getSession()
SC -> AC: Existing session
AC -> DB: Auto-redirect to dashboard
@enduml
```

## Database ER Diagram

```plantuml
@startuml
entity "auth.users" as users {
  * id : uuid <<PK>>
  --
  * email : varchar
  * created_at : timestamp
  * updated_at : timestamp
  * email_confirmed_at : timestamp
  * last_sign_in_at : timestamp
  raw_user_meta_data : jsonb
  raw_app_meta_data : jsonb
}

entity "auth.sessions" as sessions {
  * id : uuid <<PK>>
  --
  * user_id : uuid <<FK>>
  * created_at : timestamp
  * updated_at : timestamp
  * expires_at : timestamp
  refresh_token : varchar
  access_token : varchar
}

entity "auth.identities" as identities {
  * id : uuid <<PK>>
  --
  * user_id : uuid <<FK>>
  * provider : varchar
  * provider_id : varchar
  * identity_data : jsonb
  * created_at : timestamp
  * updated_at : timestamp
}

users ||--o{ sessions : "sessions.user_id -> users.id"
users ||--o{ identities : "identities.user_id -> users.id"
@enduml
```

## UI Navigation Flow

```plantuml
@startuml
state "Landing Page" as Landing {
  [*] --> Landing
}

state "Login Page" as Login {
  state "Google Button" as GoogleBtn
  state "GitHub Button" as GitHubBtn
  state "Loading State" as Loading
  state "Error State" as Error
}

state "OAuth Flow" as OAuth {
  state "Provider Popup" as Popup
  state "User Consent" as Consent
  state "Authorization" as Auth
}

state "Dashboard" as Dashboard {
  state "User Profile" as Profile
  state "Instance Management" as Instances
  state "Logout" as Logout
}

[*] --> Landing
Landing --> Login : "Get Started"
Login --> GoogleBtn : "Show options"
Login --> GitHubBtn : "Show options"
GoogleBtn --> Loading : "Click Google"
GitHubBtn --> Loading : "Click GitHub"
Loading --> OAuth : "Redirect"
OAuth --> Popup : "Open provider"
Popup --> Consent : "User login"
Consent --> Auth : "Grant permission"
Auth --> Dashboard : "Success"
Loading --> Error : "Failed"
Error --> Login : "Retry"
Dashboard --> Profile : "View profile"
Dashboard --> Instances : "Manage instances"
Dashboard --> Logout : "Sign out"
Logout --> Landing : "Redirect"
Landing --> Dashboard : "Auto-login" 
@enduml
```

## File Structure Overview

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx           # OAuth login form
│   │   ├── ProtectedRoute.tsx      # Route protection
│   │   └── PublicRoute.tsx         # Public route wrapper
│   ├── ui/                         # Shadcn UI components
│   └── common/                     # Shared components
├── contexts/
│   └── AuthContext.tsx             # Auth state management
├── hooks/
│   └── useAuth.ts                  # Authentication hook
├── pages/
│   ├── Login.tsx                   # Login page
│   ├── Dashboard.tsx               # Protected dashboard
│   └── Index.tsx                   # Landing page
├── services/
│   └── supabase/
│       └── client.ts               # Supabase configuration
└── utils/
    ├── types.ts                    # TypeScript types
    └── constants.ts                # App constants
```

## Implementation Tasks

### Phase 1: Core Authentication
1. **Setup Supabase client** with OAuth configuration
2. **Create useAuth hook** with Google/GitHub methods
3. **Build AuthContext** for state management
4. **Design LoginForm** with provider buttons only

### Phase 2: Route Protection  
1. **Implement ProtectedRoute** component
2. **Create PublicRoute** wrapper
3. **Update App routing** with auth guards
4. **Handle authentication redirects**

### Phase 3: UI/UX Polish
1. **Design clean login interface**
2. **Add loading and error states**
3. **Implement responsive design**
4. **Add logout functionality**

## Unclear Aspects

1. **OAuth Provider Configuration** - Need to configure Google/GitHub apps in Supabase dashboard
2. **Redirect URLs** - Confirm production domain for OAuth callbacks  
3. **User Profile Data** - Determine what user information to store/display
4. **Error Handling** - Define specific error messages for different failure scenarios
5. **Session Timeout** - Configure session duration and refresh behavior