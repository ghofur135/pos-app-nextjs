POS System - Point of Sale Application



Aplikasi Point of Sale (POS) lengkap yang dibangun dengan Next.js, TypeScript, Tailwind CSS, Prisma ORM, dan PostgreSQL. Aplikasi ini dirancang khusus untuk toko, warung, dan minimarket dengan fitur-fitur lengkap dan modern.



🚀 Fitur Utama



✅ Autentikasi \& Manajemen User











Login dengan email \& password







3 Role user: Admin, Operator, dan Kasir







Manajemen user (khusus Admin)







Session management dengan NextAuth.js



📦 Manajemen Produk











CRUD produk lengkap







Support barcode dan QR code







SKU management







Kategori produk







Tracking stok real-time







Alert stok minimum







Multi-unit (pcs, box, kg, liter, pack)



🏪 Point of Sale (Kasir)











Barcode Scanner (support barcode garis \& QR code)







Scan menggunakan kamera device







Input manual barcode/nama produk







Keranjang belanja interaktif







Kalkulasi otomatis (subtotal, diskon, total, kembalian)







Print struk transaksi







Riwayat transaksi lengkap



🚚 Manajemen Supplier











CRUD supplier







Informasi kontak lengkap







Integrasi dengan stok masuk



📊 Mutasi Stok











Barang Masuk (stock in) dari supplier







Barang Keluar (stock out) untuk kerusakan/retur







Tracking dengan referensi nomor







Catatan lengkap setiap mutasi







Auto-update stok produk



💰 Transaksi \& Laporan











Riwayat semua transaksi







Invoice number otomatis







Filter dan pencarian transaksi







Dashboard dengan statistik real-time:











Total produk







Transaksi hari ini







Pendapatan hari ini







Produk dengan stok rendah



⚙️ Pengaturan Toko











Identitas toko (nama, alamat, telepon, email)







Konfigurasi dapat diubah Admin



📱 Responsive Design











Mobile-first approach







Support smartphone dan tablet







Sidebar yang dapat diminimize







UI modern dengan Tailwind CSS



🛠️ Tech Stack











Framework: Next.js 15 (App Router)







Language: TypeScript







Styling: Tailwind CSS







Database: PostgreSQL







ORM: Prisma







Authentication: NextAuth.js







State Management: SWR







Icons: React Icons







Notifications: React Hot Toast







Barcode Scanner: html5-qrcode



📋 Prerequisites











Node.js 18+ atau Bun







PostgreSQL 14+







npm, yarn, atau bun



🚀 Installation











Clone repository



git clone <repository-url>

cd pos-app









Install dependencies



npm install

\# atau

yarn install

\# atau

bun install









Setup database



Buat database PostgreSQL:



CREATE DATABASE pos\_db;









Configure environment variables



Copy .env.example ke .env dan sesuaikan:



cp .env.example .env





Edit .env with your actual database credentials:



DATABASE\_URL="postgresql://YOUR\_USER:YOUR\_PASS@localhost:5432/pos\_db?schema=public"

NEXTAUTH\_URL="http://localhost:3000"

NEXTAUTH\_SECRET="generate-random-string-with-openssl"









Run database migrations



npx prisma migrate dev --name init









Seed database (optional)



Buat file prisma/seed.ts untuk data awal:



import { PrismaClient } from '@prisma/client';

import { hash } from 'bcryptjs';



const prisma = new PrismaClient();



async function main() {

&nbsp; // Create default users with hashed passwords

&nbsp; const hashedPass1 = await hash('admin123', 10);

&nbsp; const hashedPass2 = await hash('operator123', 10);

&nbsp; const hashedPass3 = await hash('kasir123', 10);



&nbsp; await prisma.user.createMany({

&nbsp;   data: \[

&nbsp;     {

&nbsp;       name: 'Admin User',

&nbsp;       email: 'admin@pos.com',

&nbsp;       password: hashedPass1,

&nbsp;       role: 'ADMIN',

&nbsp;     },

&nbsp;     {

&nbsp;       name: 'Operator User',

&nbsp;       email: 'operator@pos.com',

&nbsp;       password: hashedPass2,

&nbsp;       role: 'OPERATOR',

&nbsp;     },

&nbsp;     {

&nbsp;       name: 'Kasir User',

&nbsp;       email: 'kasir@pos.com',

&nbsp;       password: hashedPass3,

&nbsp;       role: 'KASIR',

&nbsp;     },

&nbsp;   ],

&nbsp; });



&nbsp; console.log('✅ Seeding completed!');

}



main()

&nbsp; .catch((e) => {

&nbsp;   console.error(e);

&nbsp;   process.exit(1);

&nbsp; })

&nbsp; .finally(async () => {

&nbsp;   await prisma.$disconnect();

&nbsp; });





Jalankan seed:



npx prisma db seed









Run development server



npm run dev

\# atau

yarn dev

\# atau

bun dev









Open browser



Buka http://localhost:3000



👤 Default Login Credentials



Setelah seeding database, gunakan kredensial berikut:











Admin











Email: admin@pos.com







Password: admin123







Operator











Email: operator@pos.com







Password: operator123







Kasir











Email: kasir@pos.com







Password: kasir123



📁 Project Structure



pos-app/

├── prisma/

│   └── schema.prisma          # Database schema

├── src/

│   ├── app/

│   │   ├── api/               # API routes

│   │   │   ├── auth/          # Authentication

│   │   │   ├── dashboard/     # Dashboard stats

│   │   │   ├── products/      # Products CRUD

│   │   │   ├── suppliers/     # Suppliers CRUD

│   │   │   ├── stock-mutations/# Stock mutations

│   │   │   ├── transactions/  # Transactions

│   │   │   ├── users/         # Users management

│   │   │   └── settings/      # Store settings

│   │   ├── dashboard/         # Dashboard pages

│   │   │   ├── products/      # Products management

│   │   │   ├── suppliers/     # Suppliers management

│   │   │   ├── stock-in/      # Stock in

│   │   │   ├── stock-out/     # Stock out

│   │   │   ├── pos/           # POS/Cashier

│   │   │   ├── transactions/  # Transactions history

│   │   │   ├── users/         # Users management

│   │   │   └── settings/      # Store settings

│   │   ├── login/             # Login page

│   │   ├── globals.css        # Global styles

│   │   ├── layout.tsx         # Root layout

│   │   └── page.tsx           # Home page

│   ├── components/

│   │   ├── Sidebar.tsx        # Navigation sidebar

│   │   └── Header.tsx         # Dashboard header

│   ├── lib/

│   │   ├── prisma.ts          # Prisma client

│   │   └── auth.ts            # Auth configuration

│   └── types/

│       └── next-auth.d.ts     # NextAuth types

├── .env                       # Environment variables

├── .env.example               # Environment example

├── .gitignore

├── next.config.ts

├── package.json

├── tailwind.config.ts

├── tsconfig.json

└── README.md





🎯 Role \& Permissions















Fitur







Admin







Operator







Kasir











Dashboard







✅







✅







✅











Produk (View)







✅







✅







❌











Produk (Create/Edit)







✅







✅







❌











Produk (Delete)







✅







❌







❌











Supplier







✅







✅







❌











Barang Masuk







✅







✅







❌











Barang Keluar







✅







✅







❌











POS/Kasir







✅







✅







✅











Transaksi







✅







✅







✅











User Management







✅







❌







❌











Pengaturan Toko







✅







❌







❌



📱 Barcode Scanner Usage











Buka halaman POS/Kasir







Klik tombol Barcode icon







Izinkan akses kamera







Arahkan kamera ke barcode atau QR code







Produk akan otomatis ditambahkan ke keranjang



Alternatif: Ketik barcode/nama produk secara manual dan tekan Enter.



🔧 Development



Run Prisma Studio



npx prisma studio





Generate Prisma Client



npx prisma generate





Create Migration



npx prisma migrate dev --name your\_migration\_name





Build for Production



npm run build

npm start





Lint



npm run lint





📝 API Endpoints



Authentication











POST /api/auth/signin - Login







POST /api/auth/signout - Logout



Products











GET /api/products - List products







POST /api/products - Create product







GET /api/products/\[id] - Get product







PUT /api/products/\[id] - Update product







DELETE /api/products/\[id] - Delete product



Suppliers











GET /api/suppliers - List suppliers







POST /api/suppliers - Create supplier







GET /api/suppliers/\[id] - Get supplier







PUT /api/suppliers/\[id] - Update supplier







DELETE /api/suppliers/\[id] - Delete supplier



Stock Mutations











GET /api/stock-mutations - List mutations







POST /api/stock-mutations - Create mutation



Transactions











GET /api/transactions - List transactions







POST /api/transactions - Create transaction



Users (Admin only)











GET /api/users - List users







POST /api/users - Create user



Settings (Admin only)











GET /api/settings - Get store settings







POST /api/settings - Update store settings



Dashboard











GET /api/dashboard/stats - Get dashboard statistics



🤝 Contributing



Contributions are welcome! Please feel free to submit a Pull Request.



📄 License



This project is licensed under the MIT License.



🐛 Known Issues \& TODO











Add product categories CRUD UI







Add product image upload







Add export to Excel/PDF for reports







Add date range filter for transactions







Add multi-language support







Add dark mode







Add product variant support



📞 Support



Untuk pertanyaan dan dukungan, silakan buka issue di repository ini.







Developed with ❤️ using Next.js and TypeScript

