# Asset Lifecycle & Workflow Specification

## State Machine

```
               +---------------------------+
               |         AVAILABLE         |<--------------------+
               +---------------------------+                     |
                  | assign              ^                        |
                  v                     | return (GOOD / FAIR)   |
               +---------------------------+                     |
               |         ASSIGNED          |                     |
               +---------------------------+                     |
                  | return (DAMAGED)                             |
                  v                                              |
               +---------------------------+                     |
               |          DAMAGED          |                     |
               +---------------------------+                     |
                  | send for repair                              |
                  v                                              |
               +---------------------------+                     |
               |       UNDER_REPAIR        |-- repaired ---------+
               +---------------------------+
                  |
                  v
         +-----------------+
         |     RETIRED     |
         +-----------------+

From any status:
- Asset can be marked LOST.
- AVAILABLE / DAMAGED / UNDER_REPAIR can be RETIRED.
```

## Business Invariants & Guarantees

1. **Atomic Assignment**:
   - Only assets in `AVAILABLE` status may be assigned.
   - Target employee must exist and have status `ACTIVE`.
   - `AssetAssignment`, `Asset.status = ASSIGNED`, and `AssetHistory` are committed within a single PostgreSQL transaction.

2. **Atomic Return**:
   - Can only be initiated against an active assignment (`status = ACTIVE`).
   - If returned in `DAMAGED` condition, asset status automatically transitions to `DAMAGED`.
   - If returned in `GOOD` or `FAIR` condition, asset status automatically transitions to `AVAILABLE`.
   - `AssetAssignment.status = RETURNED`, `Asset.status`, and `AssetHistory` are committed within a single PostgreSQL transaction.

3. **Audit Trail**:
   - Every state change writes an immutable `AssetHistory` entry with `action`, `previousStatus`, `newStatus`, `performedById`, and `description`.
