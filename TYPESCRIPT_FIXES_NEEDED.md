# TypeScript Fixes Needed

## Summary

The backend has approximately 80 TypeScript compilation errors that need to be fixed before the development server can run properly. These are mostly type-related issues from pre-existing code.

## Completed Fixes

✅ Updated deprecated packages:
- `socket.io-redis` → `@socket.io/redis-adapter` (v8.2.1)
- `multer` → v2.0.0-rc.4
- `eslint` → v9.0.0
- `husky` → v9.0.0
- `supertest` → v7.0.0
- Added `@types/pg` for PostgreSQL types

✅ Fixed immediate errors:
- database.ts: Added type annotation for error parameter
- index.ts: Prefixed unused parameters with underscore
- jwt.ts: Added explicit SignOptions type cast
- validation.middleware.ts: Removed unused ValidationSource type
- upload.service.ts: Removed extra closing brace

## Remaining Errors by Category

### 1. Import/Export Issues (High Priority)

**auth.middleware.ts**
- Missing export: `authenticateToken` (should be `authenticate`)
- Missing export: `requireAdmin`
- Routes are trying to import non-existent exports

**database.ts**
- Exporting `pool` as named export, but some files expect default export

**Fix Strategy:**
```typescript
// In auth.middleware.ts - add these exports:
export const authenticateToken = authenticate;
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: { code: 'AUTHORIZATION_ERROR', message: 'Admin access required' }
    });
  }
  next();
}
```

### 2. Redis Method Casing (Medium Priority)

**analytics.service.ts** - Redis methods need lowercase:
- `hGetAll` → `hgetall`
- `setEx` → `setex`
- `hIncrBy` → `hincrby`
- `lPush` → `lpush`
- `lTrim` → `ltrim`
- `lRange` → `lrange`

### 3. Unused Parameters (Low Priority)

Many functions have unused parameters that should be prefixed with `_`:
- `req` parameters in many route handlers
- `next` parameters in middleware
- `reviewerId` in moderation service

### 4. Missing Return Types (Low Priority)

Several async functions don't explicitly return values in all code paths:
- feedback.controller.ts: `submitFeedback`, `getUserFeedback`
- geo.controller.ts: `getTransitStations`

### 5. Type Mismatches (Medium Priority)

**listing.controller.ts**
- ApiResponse type doesn't have `message` property
- Need to update type definition or remove message field

**moderation.controller.ts**
- JWTPayload type missing `isModerator` property
- Need to add to auth.types.ts

**config/security.ts**
- `expectCt` property removed from helmet v7
- Need to remove this configuration

### 6. Socket.io Adapter (High Priority)

**config/socket.ts**
- Import changed from `socket.io-redis` to `@socket.io/redis-adapter`
- Need to update import and usage

```typescript
// Old:
import { createAdapter } from 'socket.io-redis';

// New:
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

// Usage also changes - need to create Redis clients
const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

await Promise.all([pubClient.connect(), subClient.connect()]);

io.adapter(createAdapter(pubClient, subClient));
```

## Quick Fix Script

To quickly fix the most critical issues, run these commands:

```bash
cd backend

# 1. Fix Redis method names
find src -name "*.ts" -type f -exec sed -i 's/\.hGetAll(/.hgetall(/g' {} +
find src -name "*.ts" -type f -exec sed -i 's/\.setEx(/.setex(/g' {} +
find src -name "*.ts" -type f -exec sed -i 's/\.hIncrBy(/.hincrby(/g' {} +
find src -name "*.ts" -type f -exec sed -i 's/\.lPush(/.lpush(/g' {} +
find src -name "*.ts" -type f -exec sed -i 's/\.lTrim(/.ltrim(/g' {} +
find src -name "*.ts" -type f -exec sed -i 's/\.lRange(/.lrange(/g' {} +
```

## Recommended Approach

Given the number of errors, here are three approaches:

### Option 1: Disable Strict Type Checking (Fastest)

Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "strict": false,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noImplicitAny": false
  }
}
```

**Pros:** Server will run immediately
**Cons:** Loses type safety benefits

### Option 2: Fix Critical Errors Only (Recommended)

Focus on fixing only the errors that prevent compilation:
1. Import/export issues
2. Socket.io adapter migration
3. Redis method casing
4. Missing type definitions

**Pros:** Maintains some type safety, reasonable time investment
**Cons:** Still have warnings

### Option 3: Fix All Errors (Most Thorough)

Systematically fix all 80 errors following the categories above.

**Pros:** Full type safety, production-ready
**Cons:** Time-consuming (estimated 2-3 hours)

## Priority Order

1. **Critical (Prevents Compilation)**
   - Import/export issues in auth.middleware.ts
   - Socket.io adapter migration
   - Database export issues

2. **High (Causes Runtime Errors)**
   - Redis method casing
   - Missing type properties (isModerator, message)

3. **Medium (Type Safety)**
   - Unused parameter warnings
   - Missing return types
   - Implicit any types

4. **Low (Code Quality)**
   - Unused imports
   - Deprecated configurations

## Next Steps

1. Choose an approach based on timeline and requirements
2. If Option 2 or 3: Start with Critical fixes
3. Test after each category of fixes
4. Update this document as fixes are completed

---

**Last Updated:** November 23, 2025
**Total Errors:** ~80
**Errors Fixed:** 5
**Remaining:** ~75
