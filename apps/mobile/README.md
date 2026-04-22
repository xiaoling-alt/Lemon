# Lemon Planet Mobile

Flutter client for Lemon Planet Phase 5.

## Current progress

- Project scaffold initialized under `apps/mobile`
- API base/client created
- Home page + products list + product detail page

## Run locally

1. Install Flutter SDK (3.22+ recommended)
2. Start backend API in repo root:
   - `pnpm dev:api`
3. In this directory:
   - `flutter pub get`
   - `flutter run --dart-define=API_BASE_URL=http://<your-host>:3000/api/v1`

> For emulator, `127.0.0.1` may not point to your host machine. Use host LAN IP or emulator-specific loopback.
