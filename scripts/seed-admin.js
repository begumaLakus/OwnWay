/**
 * Admin kullanıcısını veritabanına ekler.
 * Çalıştırmak için: npm run seed:admin
 */

require('dotenv').config();
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  // Bilgiler .env'den (ADMIN_EMAIL, ADMIN_PASSWORD) okunur; şifre verilmezse rastgele üretilir.
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) throw new Error('ADMIN_EMAIL .env içinde tanımlı olmalı.');
  const generated = !process.env.ADMIN_PASSWORD;
  const adminPassword = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url');

  // Mevcut admin kontrolü
  const existing = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existing) {
    // Sadece rolünü güncelle
    await prisma.user.update({
      where: { email: adminEmail },
      data: { role: 'ADMIN' },
    });
    console.log(`✅ Mevcut kullanıcı "${adminEmail}" rolü ADMIN olarak güncellendi.`);
    return;
  }

  // Admin kullanıcısı oluştur
  const hashed = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.create({
    data: {
      email: adminEmail,
      password_hash: hashed,
      role: 'ADMIN',
      profile: {
        create: {
          first_name: 'Admin',
          last_name: 'OwnWay',
        },
      },
    },
  });

  console.log(`✅ Admin kullanıcısı oluşturuldu!`);
  console.log(`   📧 E-posta : ${adminEmail}`);
  if (generated) console.log(`   🔑 Üretilen şifre (bir kez gösterilir): ${adminPassword}`);
  console.log(`   🆔 ID      : ${admin.id}`);
}

main()
  .catch((e) => {
    console.error('❌ Hata:', e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
