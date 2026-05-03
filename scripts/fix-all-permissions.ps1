# Script to fix all permission checks to support wildcard "*"

$files = @(
    "controllers/admin/user.controller.ts",
    "controllers/admin/supplier.controller.ts",
    "controllers/admin/stock-import.controller.ts",
    "controllers/admin/role.controller.ts",
    "controllers/admin/product.controller.ts",
    "controllers/admin/permission.controller.ts",
    "controllers/admin/category.controller.ts"
)

foreach ($file in $files) {
    $path = Join-Path $PSScriptRoot "..\$file"
    if (Test-Path $path) {
        $content = Get-Content $path -Raw
        
        # Replace pattern: if (reqAuth.permissions && !reqAuth.permissions.includes("xxx")) {
        # With: const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("xxx");
        #       if (reqAuth.permissions && !hasPermission) {
        
        $pattern = 'if \(reqAuth\.permissions && !reqAuth\.permissions\.includes\("([^"]+)"\)\) \{'
        $replacement = 'const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("$1");
    if (reqAuth.permissions && !hasPermission) {'
        
        $newContent = $content -replace $pattern, $replacement
        
        if ($content -ne $newContent) {
            Set-Content $path $newContent -NoNewline
            Write-Host "Fixed: $file" -ForegroundColor Green
        } else {
            Write-Host "No changes: $file" -ForegroundColor Yellow
        }
    } else {
        Write-Host "Not found: $file" -ForegroundColor Red
    }
}

Write-Host "`nDone!" -ForegroundColor Cyan
