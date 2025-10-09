import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create default users
  console.log('👥 Creating users...');
  const adminPassword = await hash('admin123', 10);
  const operatorPassword = await hash('operator123', 10);
  const kasirPassword = await hash('kasir123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@pos.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@pos.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const operator = await prisma.user.upsert({
    where: { email: 'operator@pos.com' },
    update: {},
    create: {
      name: 'Operator User',
      email: 'operator@pos.com',
      password: operatorPassword,
      role: 'OPERATOR',
    },
  });

  const kasir = await prisma.user.upsert({
    where: { email: 'kasir@pos.com' },
    update: {},
    create: {
      name: 'Kasir User',
      email: 'kasir@pos.com',
      password: kasirPassword,
      role: 'KASIR',
    },
  });

  console.log('✅ Users created');

  // Create store settings
  console.log('🏪 Creating store settings...');
  const store = await prisma.store.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      name: 'Toko Saya',
      address: 'Jl. Contoh No. 123, Jakarta',
      phone: '021-12345678',
      email: 'info@tokosaya.com',
      description: 'Toko retail modern dengan sistem POS terintegrasi',
    },
  });

  console.log('✅ Store settings created');

  // Create sample categories
  console.log('📂 Creating categories...');
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'cat-1' },
      update: {},
      create: {
        id: 'cat-1',
        name: 'Makanan',
      },
    }),
    prisma.category.upsert({
      where: { id: 'cat-2' },
      update: {},
      create: {
        id: 'cat-2',
        name: 'Minuman',
      },
    }),
    prisma.category.upsert({
      where: { id: 'cat-3' },
      update: {},
      create: {
        id: 'cat-3',
        name: 'Kebutuhan Rumah',
      },
    }),
  ]);

  console.log('✅ Categories created');

  // Create sample suppliers
  console.log('🚚 Creating suppliers...');
  const suppliers = await Promise.all([
    prisma.supplier.upsert({
      where: { id: 'sup-1' },
      update: {},
      create: {
        id: 'sup-1',
        name: 'PT Distributor Jaya',
        address: 'Jl. Industri No. 45, Jakarta',
        phone: '021-98765432',
        email: 'sales@distributorjaya.com',
      },
    }),
    prisma.supplier.upsert({
      where: { id: 'sup-2' },
      update: {},
      create: {
        id: 'sup-2',
        name: 'CV Mitra Sukses',
        address: 'Jl. Raya Bogor KM 15, Bogor',
        phone: '0251-123456',
        email: 'info@mitrasukses.com',
      },
    }),
  ]);

  console.log('✅ Suppliers created');

  // Create sample products
  console.log('📦 Creating products...');
  const products = await Promise.all([
    prisma.product.upsert({
      where: { barcode: '8992761111111' },
      update: {},
      create: {
        name: 'Indomie Goreng',
        barcode: '8992761111111',
        sku: 'IDM-001',
        description: 'Mie instan rasa goreng',
        price: 3500,
        cost: 2500,
        stock: 100,
        minStock: 20,
        unit: 'pcs',
        categoryId: 'cat-1',
      },
    }),
    prisma.product.upsert({
      where: { barcode: '8993675543210' },
      update: {},
      create: {
        name: 'Aqua Botol 600ml',
        barcode: '8993675543210',
        sku: 'AQU-001',
        description: 'Air mineral kemasan 600ml',
        price: 4000,
        cost: 3000,
        stock: 150,
        minStock: 30,
        unit: 'pcs',
        categoryId: 'cat-2',
      },
    }),
    prisma.product.upsert({
      where: { barcode: '8998899001234' },
      update: {},
      create: {
        name: 'Sunlight Cuci Piring 800ml',
        barcode: '8998899001234',
        sku: 'SUN-001',
        description: 'Sabun cuci piring jeruk nipis',
        price: 12000,
        cost: 9000,
        stock: 50,
        minStock: 10,
        unit: 'pcs',
        categoryId: 'cat-3',
      },
    }),
    prisma.product.upsert({
      where: { barcode: '8992696000123' },
      update: {},
      create: {
        name: 'Biskuit Roma Kelapa',
        barcode: '8992696000123',
        sku: 'ROM-001',
        description: 'Biskuit rasa kelapa',
        price: 8500,
        cost: 6500,
        stock: 75,
        minStock: 15,
        unit: 'pack',
        categoryId: 'cat-1',
      },
    }),
    prisma.product.upsert({
      where: { barcode: '8996001600023' },
      update: {},
      create: {
        name: 'Teh Pucuk Harum 500ml',
        barcode: '8996001600023',
        sku: 'TEP-001',
        description: 'Minuman teh kemasan',
        price: 5000,
        cost: 3500,
        stock: 120,
        minStock: 25,
        unit: 'pcs',
        categoryId: 'cat-2',
      },
    }),
  ]);

  console.log('✅ Products created');

  // Create 100 random products
  console.log('📦 Creating 100 random products...');
  const randomProducts = [];
  for (let i = 0; i < 100; i++) {
    const productName = faker.commerce.productName();
    const price = parseFloat(faker.commerce.price({ min: 10000, max: 500000 }));
    const cost = price * 0.8; // 80% of price
    const stock = faker.number.int({ min: 20, max: 200 });

    randomProducts.push({
      name: productName,
      barcode: faker.string.numeric(13),
      sku: `SKU-${faker.string.alphanumeric(8).toUpperCase()}`,
      description: faker.commerce.productDescription(),
      price: price,
      cost: cost,
      stock: stock,
      minStock: 10,
      unit: 'pcs',
      categoryId: categories[faker.number.int({ min: 0, max: categories.length - 1 })].id,
    });
  }

  await prisma.product.createMany({
    data: randomProducts,
  });

  console.log('✅ 100 random products created');


  console.log('\n✨ Seed completed successfully!');
  console.log('\n📋 Login credentials:');
  console.log('Admin: admin@pos.com / admin123');
  console.log('Operator: operator@pos.com / operator123');
  console.log('Kasir: kasir@pos.com / kasir123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });