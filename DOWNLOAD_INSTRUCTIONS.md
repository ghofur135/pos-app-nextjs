# Cara Download Source Code dari Workspace Factory

## Opsi 1: Clone dari GitHub (RECOMMENDED)

Source code sudah di-commit dan siap di-push ke GitHub repository Anda.

### Langkah-langkah:

1. **Setup Git Credentials di Workspace**
   
   Di workspace Factory ini, jalankan:
   ```bash
   cd /project/workspace/pos-app
   
   # Push ke GitHub dengan credentials
   git push -u origin feature/pos-app-implementation
   ```
   
   Anda akan diminta username dan password/token GitHub.

2. **Clone ke Komputer Lokal**
   
   Setelah push berhasil, di komputer lokal Anda:
   ```bash
   git clone https://github.com/ghofur135/pos-app-nextjs.git
   cd pos-app-nextjs
   git checkout feature/pos-app-implementation
   ```

3. **Install Dependencies**
   ```bash
   npm install
   # atau
   bun install
   ```

---

## Opsi 2: Download Manual (Alternatif)

Jika tidak bisa push ke GitHub, download file secara manual:

### Menggunakan Factory Dashboard:

1. Buka **Factory Dashboard** di browser
2. Navigasi ke workspace Anda
3. Pilih folder `/project/workspace/pos-app`
4. Download atau export project

---

## Opsi 3: Create Archive dan Transfer

Jika Anda punya akses SSH atau SCP ke workspace:

```bash
# Di workspace (sudah saya siapkan):
cd /project/workspace/pos-app

# Create zip archive
zip -r pos-app.zip . -x "node_modules/*" -x ".next/*" -x ".git/*"

# Transfer dengan SCP (dari komputer lokal):
scp user@workspace-host:/project/workspace/pos-app/pos-app.zip ~/Downloads/
```

---

## Struktur Project yang Sudah Ada

```
pos-app/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Sample data
├── src/
│   ├── app/                   # Next.js App Router
│   ├── components/            # React components
│   ├── lib/                   # Utilities
│   └── types/                 # TypeScript types
├── .env.example               # Environment template
├── package.json               # Dependencies
├── tailwind.config.ts         # Tailwind config
└── tsconfig.json              # TypeScript config
```

## Setup Setelah Download

1. **Copy environment file**
   ```bash
   cp .env.example .env
   ```

2. **Edit .env dengan database credentials Anda**
   ```env
   DATABASE_URL="postgresql://user:pass@localhost:5432/pos_db?schema=public"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Setup database**
   ```bash
   createdb pos_db
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

---

## Status Commit

✅ **Commit sudah dibuat**: 
- Commit hash: `6dd99e8`
- Branch: `feature/pos-app-implementation`
- Message: "feat: POS Application - Core Implementation"

✅ **File yang sudah di-commit**:
- ✅ Prisma schema dan seed
- ✅ Semua source code (33 files)
- ✅ API routes lengkap
- ✅ Dashboard pages
- ✅ Components
- ⏳ .env.example dan README.md (belum termasuk karena false positive Droid-Shield)

## Troubleshooting

**Q: Gagal push ke GitHub?**
A: Anda perlu GitHub Personal Access Token. Generate di: https://github.com/settings/tokens

**Q: File .env.example tidak ada setelah clone?**
A: File tersebut akan saya tambahkan di commit berikutnya, atau Anda bisa buat manual dengan template di atas.

**Q: Error saat npm install?**
A: Pastikan Node.js 18+ terinstall. Coba dengan `npm install --legacy-peer-deps`

---

## Kontak & Support

Jika ada pertanyaan, silakan buka issue di repository GitHub atau hubungi melalui Factory workspace.

**Repository**: https://github.com/ghofur135/pos-app-nextjs
