import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@foodsheet.com" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@foodsheet.com",
      password,
      role: "ADMIN",
    },
  });

  const consumer = await prisma.user.upsert({
    where: { email: "chioma@example.com" },
    update: {},
    create: {
      name: "Chioma Okafor",
      email: "chioma@example.com",
      phone: "08031234567",
      password,
      role: "CONSUMER",
    },
  });

  const vendorUser = await prisma.user.upsert({
    where: { email: "vendor@foodsheet.com" },
    update: {},
    create: {
      name: "Emeka Nwosu",
      email: "vendor@foodsheet.com",
      phone: "08099887766",
      password,
      role: "VENDOR",
    },
  });

  const vendor1 = await prisma.vendor.upsert({
    where: { ownerId: vendorUser.id },
    update: {},
    create: {
      ownerId: vendorUser.id,
      businessName: "Mama Put Kitchen",
      description: "Authentic Nigerian home-cooked meals prepared with love",
      address: "12 Awolowo Road, Ikoyi, Lagos",
      deliveryFee: 500,
      rating: 4.5,
      isOpen: true,
    },
  });

  const vendor2User = await prisma.user.upsert({
    where: { email: "amaka@example.com" },
    update: {},
    create: {
      name: "Amaka Chukwu",
      email: "amaka@example.com",
      phone: "08075544332",
      password,
      role: "VENDOR",
    },
  });

  const vendor2 = await prisma.vendor.upsert({
    where: { ownerId: vendor2User.id },
    update: {},
    create: {
      ownerId: vendor2User.id,
      businessName: "Suya Spot",
      description: "Best suya and grilled meats in town",
      address: "5 Bode Thomas Street, Surulere, Lagos",
      deliveryFee: 300,
      rating: 4.8,
      isOpen: true,
    },
  });

  const vendor3User = await prisma.user.upsert({
    where: { email: "tunde@example.com" },
    update: {},
    create: {
      name: "Tunde Balogun",
      email: "tunde@example.com",
      phone: "08061122334",
      password,
      role: "VENDOR",
    },
  });

  const vendor3 = await prisma.vendor.upsert({
    where: { ownerId: vendor3User.id },
    update: {},
    create: {
      ownerId: vendor3User.id,
      businessName: "Jollof House",
      description: "Party jollof rice and special Nigerian delicacies",
      address: "25 Adeniyi Jones, Ikeja, Lagos",
      deliveryFee: 0,
      rating: 4.2,
      isOpen: true,
    },
  });

  // Campuses
  const campuses = [
    { name: "University of Lagos (UNILAG)", city: "Lagos", state: "Lagos" },
    { name: "Lagos State University (LASU)", city: "Lagos", state: "Lagos" },
    { name: "Yaba College of Technology (YABATECH)", city: "Lagos", state: "Lagos" },
    { name: "University of Ibadan (UI)", city: "Ibadan", state: "Oyo" },
    { name: "Obafemi Awolowo University (OAU)", city: "Ile-Ife", state: "Osun" },
    { name: "University of Nigeria, Nsukka (UNN)", city: "Nsukka", state: "Enugu" },
    { name: "University of Port Harcourt (UNIPORT)", city: "Port Harcourt", state: "Rivers" },
    { name: "Bayero University Kano (BUK)", city: "Kano", state: "Kano" },
    { name: "University of Abuja (UNIABUJA)", city: "Abuja", state: "FCT" },
    { name: "Ahmadu Bello University (ABU)", city: "Zaria", state: "Kaduna" },
  ];

  const createdCampuses = [];
  for (const campus of campuses) {
    const existing = await prisma.campus.findFirst({ where: { name: campus.name } });
    const c = existing
      ? existing
      : await prisma.campus.create({ data: campus });
    createdCampuses.push(c);
  }

  // Assign vendors to nearby campuses (Lagos vendors to Lagos campuses)
  const lagosCampuses = createdCampuses.filter((c) => c.state === "Lagos");
  for (const campus of lagosCampuses) {
    for (const v of [vendor1, vendor2, vendor3]) {
      await prisma.vendorCampus.create({
        data: { vendorId: v.id, campusId: campus.id },
      }).catch(() => {});
    }
  }

  // Vendor 3 (Jollof House) also delivers to OAU
  const oau = createdCampuses.find((c) => c.name.includes("OAU"));
  if (oau) {
    await prisma.vendorCampus.create({
      data: { vendorId: vendor3.id, campusId: oau.id },
    }).catch(() => {});
  }

  // Menu items for Mama Put Kitchen
  const menuItems1 = [
    { name: "Jollof Rice & Chicken", description: "Classic Nigerian jollof rice with fried chicken", price: 2500, category: "Main" },
    { name: "Egusi Soup & Pounded Yam", description: "Rich melon seed soup with smooth pounded yam", price: 3000, category: "Main" },
    { name: "Fried Rice & Turkey", description: "Spiced fried rice with grilled turkey", price: 2800, category: "Main" },
    { name: "Pepper Soup", description: "Spicy traditional pepper soup with goat meat", price: 2000, category: "Specials" },
    { name: "Zobo Drink", description: "Hibiscus zobo drink with ginger & pineapple", price: 500, category: "Drinks" },
    { name: "Moi Moi", description: "Steamed bean pudding with pepper sauce", price: 800, category: "Small Chops" },
    { name: "Chin Chin", description: "Crispy fried chin chin snack", price: 500, category: "Small Chops" },
  ];

  const menuItems2 = [
    { name: "Beef Suya", description: "Spicy grilled beef suya with yaji spice", price: 2000, category: "Main" },
    { name: "Chicken Suya", description: "Grilled chicken suya with onions & pepper", price: 2500, category: "Main" },
    { name: "Gizzard Suya", description: "Grilled spicy gizzard suya", price: 2000, category: "Main" },
    { name: "Kilishi", description: "Dried spiced meat strips", price: 1500, category: "Small Chops" },
    { name: "Kunun Aya", description: "Refreshing tiger nut drink", price: 500, category: "Drinks" },
  ];

  const menuItems3 = [
    { name: "Party Jollof Rice", description: "Smoky party-style jollof rice with assorted meat", price: 3500, category: "Main" },
    { name: "Coconut Rice", description: "Creamy coconut rice with shrimp", price: 3000, category: "Main" },
    { name: "Ofada Rice & Ayamase", description: "Local ofada rice with green pepper sauce", price: 3200, category: "Main" },
    { name: "Asun", description: "Spicy grilled goat meat with peppers", price: 2500, category: "Specials" },
    { name: "Chapman", description: "Nigerian chapman mocktail", price: 1000, category: "Drinks" },
    { name: "Puff Puff", description: "Fluffy deep-fried dough balls", price: 700, category: "Small Chops" },
  ];

  for (const item of menuItems1) {
    await prisma.menuItem.create({ data: { ...item, vendorId: vendor1.id } });
  }
  for (const item of menuItems2) {
    await prisma.menuItem.create({ data: { ...item, vendorId: vendor2.id } });
  }
  for (const item of menuItems3) {
    await prisma.menuItem.create({ data: { ...item, vendorId: vendor3.id } });
  }

  await prisma.platformSetting.upsert({
    where: { key: "commission_rate" },
    update: {},
    create: { key: "commission_rate", value: "10" },
  });
  await prisma.platformSetting.upsert({
    where: { key: "delivery_radius_km" },
    update: {},
    create: { key: "delivery_radius_km", value: "10" },
  });

  console.log("Seed completed!");
  console.log("---");
  console.log("Admin: admin@foodsheet.com / password123");
  console.log("Consumer: chioma@example.com / password123");
  console.log("Vendor: vendor@foodsheet.com / password123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
