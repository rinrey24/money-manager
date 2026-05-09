# Money Manager

Aplikasi pencatatan keuangan personal **offline-first** untuk Android & iOS. Dibangun dengan Expo (React Native) + TypeScript.

## Tech Stack

- **Framework**: Expo SDK 54 + React Native + TypeScript
- **Navigation**: Expo Router v6 (file-based routing)
- **Styling**: NativeWind v4 (Tailwind CSS)
- **Database**: expo-sqlite (offline-first)
- **State**: Zustand
- **Charts**: react-native-gifted-charts
- **i18n**: i18next + react-i18next
- **Icons**: lucide-react-native
- **Animations**: react-native-reanimated

## Fitur

- CRUD Transaksi (pemasukan/pengeluaran)
- CRUD Kategori dengan icon & warna
- CRUD Akun (Cash, Bank, E-Wallet)
- Dashboard dengan ringkasan saldo & chart
- Statistik bulanan dengan pie & bar chart
- Dark/Light mode
- Multi-bahasa Indonesia & English
- Ekspor ke Excel (.xlsx)
- Pencarian & filter transaksi

## Cara Install

```bash
# Clone repository
git clone <repo-url>
cd money-manager

# Install dependencies
npm install

# Jalankan aplikasi
npx expo start
```

## Build Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Login ke Expo
eas login

# Build APK Android (preview)
eas build --profile preview --platform android

# Build Production
eas build --profile production --platform all
```

## Struktur Folder

```
money-manager/
├── app/                    # Expo Router pages
│   ├── (tabs)/             # Tab navigation
│   ├── transaction/        # Transaction screens
│   ├── category/           # Category screens
│   └── account/            # Account screens
├── src/
│   ├── components/         # UI components
│   ├── db/                 # Database layer
│   ├── stores/             # Zustand stores
│   ├── hooks/              # Custom hooks
│   ├── lib/                # Utilities, i18n, theme
│   └── types/              # TypeScript types
└── assets/                 # Images, icons
```

## Lisensi

MIT
