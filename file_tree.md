# Project File Structure

## Authentication System Architecture

```
shadcn-ui/src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx           # Clean OAuth login form with Google/GitHub buttons
│   │   ├── ProtectedRoute.tsx      # Route wrapper for authenticated pages
│   │   ├── PublicRoute.tsx         # Route wrapper for public pages
│   │   └── AuthButton.tsx          # Reusable OAuth provider button
│   ├── ui/                         # Shadcn UI components (existing)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   └── ...
│   └── common/
│       ├── LoadingSpinner.tsx      # Loading state component
│       └── ErrorMessage.tsx        # Error display component
├── contexts/
│   └── AuthContext.tsx             # React context for auth state management
├── hooks/
│   ├── useAuth.ts                  # Main authentication hook
│   └── useSupabase.ts              # Supabase client hook (optional)
├── pages/
│   ├── Index.tsx                   # Landing page (public)
│   ├── Login.tsx                   # OAuth login page (public)
│   ├── Dashboard.tsx               # Main dashboard (protected)
│   └── NotFound.tsx                # 404 page
├── services/
│   └── supabase/
│       ├── client.ts               # Supabase client configuration
│       └── auth.ts                 # Auth service methods (optional)
├── utils/
│   ├── types.ts                    # TypeScript type definitions
│   ├── constants.ts                # App constants (routes, etc.)
│   └── helpers.ts                  # Utility functions
├── App.tsx                         # Main app with routing and providers
└── main.tsx                        # App entry point
```

## Key Files to Create/Modify

### 1. Core Authentication Files
- `src/services/supabase/client.ts` - Supabase configuration
- `src/hooks/useAuth.ts` - Authentication logic
- `src/contexts/AuthContext.tsx` - Global auth state

### 2. UI Components  
- `src/components/auth/LoginForm.tsx` - Replace mobile OTP form
- `src/components/auth/ProtectedRoute.tsx` - Route protection
- `src/pages/Login.tsx` - Clean login page design

### 3. App Structure
- `src/App.tsx` - Update routing with auth guards
- `src/utils/types.ts` - Add auth-related types
- `src/utils/constants.ts` - Add route constants

## Implementation Priority

### Phase 1: Foundation (Critical)
1. Supabase client setup
2. useAuth hook implementation  
3. AuthContext creation
4. Basic LoginForm with OAuth buttons

### Phase 2: Integration (Important)
1. ProtectedRoute implementation
2. App.tsx routing updates
3. Login page redesign
4. Remove all mobile OTP code

### Phase 3: Polish (Nice-to-have)
1. Loading states and error handling
2. Responsive design improvements
3. User profile display
4. Logout functionality

This structure ensures a clean separation of concerns and makes the authentication system maintainable and scalable.