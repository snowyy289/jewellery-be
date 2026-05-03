# Fix Permission Checks

Thay thế tất cả các dòng:
```typescript
if (reqAuth.permissions && !reqAuth.permissions.includes("PERMISSION_NAME")) {
```

Thành:
```typescript
const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("PERMISSION_NAME");
if (reqAuth.permissions && !hasPermission) {
```

## Files cần fix:
- controllers/admin/supplier.controller.ts
- controllers/admin/stock-import.controller.ts  
- controllers/admin/stock-export.controller.ts (không có permission check)
- controllers/admin/user.controller.ts
- controllers/admin/category.controller.ts
- controllers/admin/product.controller.ts
- controllers/admin/role.controller.ts
- controllers/admin/permission.controller.ts
- controllers/admin/my-profile.controller.ts

Hoặc import helper:
```typescript
import { hasPermission } from "../../helpers/permission.helper";

// Usage:
if (!hasPermission(reqAuth.permissions, "supplier-view")) {
  res.json({ code: "error", message: "Không có quyền!" });
  return;
}
```
