#!/bin/bash
set -e

# ── Arc packages to link (must match arc/prepare_development_enviroment.sh) ──
ARC_PACKAGES=(
  "@arcote.tech/arc"
  "@arcote.tech/arc-react"
  "@arcote.tech/arc-auth"
  "@arcote.tech/arc-utils"
  "@arcote.tech/arc-workspace"
  "@arcote.tech/arc-ui"
  "@arcote.tech/arc-ds"
  "@arcote.tech/arc-cli"
  "@arcote.tech/platform"
  "@arcote.tech/platform-server"
  "@arcote.tech/platform-ui"
  "@arcote.tech/platform-dev-module"
)

echo "🧹 Cleaning node_modules..."
find . -name "node_modules" -type d -prune -exec rm -rf {} +

echo "📦 Installing dependencies..."
bun install

echo "🔗 Cleaning old @arcote.tech links..."
find . -type d -name "@arcote.tech" -exec rm -rf {} +

echo "🔗 Linking arc packages..."
for pkg in "${ARC_PACKAGES[@]}"; do
  echo "  → $pkg"
  bun link "$pkg"
done

echo "🧹 Cleaning duplicate @arcote.tech folders (keeping root)..."
find . -type d -name "@arcote.tech" -not -path "./node_modules/@arcote.tech" -exec rm -rf {} +

echo "🔨 Building context packages (arc CLI)..."
for pkg in packages/*/; do
  if [ -f "$pkg/package.json" ] && grep -q '"main": "./dist/' "$pkg/package.json" 2>/dev/null; then
    echo "  → $pkg"
    (cd "$pkg" && bunx arc build 2>/dev/null || true)
  fi
done

echo "✅ Local arc environment ready!"
