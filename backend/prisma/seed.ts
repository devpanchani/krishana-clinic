import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Create Admin User
  const admin = await prisma.user.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      phone: '9999999999',
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user created:', admin.name);

  // 2. Create Doctor User
  const doctor = await prisma.user.upsert({
    where: { phone: '8888888888' },
    update: {},
    create: {
      phone: '8888888888',
      name: 'Dr. Bharatiben Patel',
      role: 'DOCTOR',
    },
  });
  console.log('✅ Doctor user created:', doctor.name);

  // 3. Create Patient User
  const patient = await prisma.user.upsert({
    where: { phone: '7777777777' },
    update: {},
    create: {
      phone: '7777777777',
      name: 'Test Patient',
      role: 'PATIENT',
    },
  });
  console.log('✅ Test patient created:', patient.name);

  // 4. Create Ayurvedic Products
  const products = [
    {
      name: 'Ashwagandha Powder',
      slug: 'ashwagandha-powder',
      description: 'Pure Ashwagandha root powder. Helps reduce stress and anxiety, improves sleep quality, and boosts immunity.',
      ingredients: '100% Organic Ashwagandha Root (Withania somnifera)',
      benefits: 'Stress relief, Improved sleep, Enhanced stamina',
      dosageInstructions: '1/2 to 1 teaspoon twice daily with warm milk or water after meals.',
      price: 250,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Churna (Powder)',
      doshaType: 'VATA' as const,
      inventoryCount: 50,
      isActive: true,
      isFeatured: true,
    },
    {
      name: 'Triphala Churna',
      slug: 'triphala-churna',
      description: 'A classic Ayurvedic digestive blend of three fruits: Amalaki, Bibhitaki, and Haritaki. Promotes healthy digestion and gentle detox.',
      ingredients: 'Amalaki (Emblica officinalis), Bibhitaki (Terminalia bellirica), Haritaki (Terminalia chebula)',
      benefits: 'Digestive health, Natural detox, Rich in Vitamin C',
      dosageInstructions: '1 teaspoon with warm water before bedtime.',
      price: 180,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Churna (Powder)',
      doshaType: 'TRIDOSHIC' as const,
      inventoryCount: 100,
      isActive: true,
      isFeatured: true,
    },
    {
      name: 'Brahmi Vati',
      slug: 'brahmi-vati',
      description: 'A powerful brain tonic that enhances memory, concentration, and cognitive functions. Also helps in calming the mind.',
      ingredients: 'Brahmi (Bacopa monnieri), Shankhpushpi, Vacha',
      benefits: 'Memory enhancement, Better focus, Calms the mind',
      dosageInstructions: '1-2 tablets twice daily with water or as directed by physician.',
      price: 320,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Vati (Tablets)',
      doshaType: 'PITTA' as const,
      inventoryCount: 30,
      isActive: true,
      isFeatured: false,
    },
    {
      name: 'Kumkumadi Tailam',
      slug: 'kumkumadi-tailam',
      description: 'An authentic Ayurvedic facial oil formulated with pure saffron. Helps illuminate skin, reduce dark circles and blemishes.',
      ingredients: 'Saffron (Kumkuma), Sandalwood, Manjistha, Sesame oil base',
      benefits: 'Glowing skin, Reduces blemishes, Anti-aging properties',
      dosageInstructions: 'Take 3-5 drops, apply evenly on clean face and massage gently.',
      price: 850,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Tailam (Oils)',
      doshaType: 'TRIDOSHIC' as const,
      inventoryCount: 20,
      isActive: true,
      isFeatured: true,
    },
    {
      name: 'Chyawanprash',
      slug: 'chyawanprash',
      description: 'A traditional Ayurvedic immunity booster formulated with Amalaki and over 40 potent herbs.',
      ingredients: 'Amalaki, Ashwagandha, Tulsi, Guduchi, Ghee, Honey',
      benefits: 'Boosts immunity, Improves respiratory health, Anti-aging',
      dosageInstructions: '1-2 teaspoons daily, preferably with warm milk.',
      price: 450,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Avaleha (Paste)',
      doshaType: 'TRIDOSHIC' as const,
      inventoryCount: 40,
      isActive: true,
      isFeatured: true,
    },
    {
      name: 'Kanchanar Guggulu',
      slug: 'kanchanar-guggulu',
      description: 'Used in Ayurveda to support healthy lymphatic system and maintain proper thyroid function.',
      ingredients: 'Kanchanar bark, Guggulu resin, Triphala, Trikatu',
      benefits: 'Supports thyroid function, Lymphatic health, Reduces cysts',
      dosageInstructions: '2 tablets twice a day after meals.',
      price: 280,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Vati (Tablets)',
      doshaType: 'KAPHA' as const,
      inventoryCount: 25,
      isActive: true,
      isFeatured: false,
    },
    {
      name: 'Avipattikar Churna',
      slug: 'avipattikar-churna',
      description: 'Highly effective for hyperacidity, heartburn, and mild constipation.',
      ingredients: 'Trikatu, Triphala, Musta, Vida Lavana, Trivrit',
      benefits: 'Relieves acidity, Mild laxative, Improves digestion',
      dosageInstructions: '3-6 grams before meals with water.',
      price: 220,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Churna (Powder)',
      doshaType: 'PITTA' as const,
      inventoryCount: 60,
      isActive: true,
      isFeatured: false,
    },
    {
      name: 'Mahanarayan Tailam',
      slug: 'mahanarayan-tailam',
      description: 'A traditional Ayurvedic massage oil that helps relieve joint and muscle stiffness.',
      ingredients: 'Dashamoola, Shatavari, Ashwagandha, Sesame oil',
      benefits: 'Relieves joint pain, Strengthens muscles, Reduces stiffness',
      dosageInstructions: 'Warm the oil slightly and massage on affected areas.',
      price: 400,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Tailam (Oils)',
      doshaType: 'VATA' as const,
      inventoryCount: 35,
      isActive: true,
      isFeatured: true,
    },
    {
      name: 'Shatavari Powder',
      slug: 'shatavari-powder',
      description: 'A rejuvenating Ayurvedic herb specifically beneficial for female reproductive health and hormonal balance.',
      ingredients: '100% Organic Shatavari Root (Asparagus racemosus)',
      benefits: 'Hormonal balance, Supports lactation, Cooling effect',
      dosageInstructions: '1/2 to 1 teaspoon twice daily with warm milk.',
      price: 290,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Churna (Powder)',
      doshaType: 'PITTA' as const,
      inventoryCount: 45,
      isActive: true,
      isFeatured: false,
    },
    {
      name: 'Arogyavardhini Vati',
      slug: 'arogyavardhini-vati',
      description: 'A potent formulation that promotes overall health, supports liver function, and aids in weight management.',
      ingredients: 'Kutki, Shilajit, Guggulu, Triphala',
      benefits: 'Liver support, Weight management, Clear skin',
      dosageInstructions: '1-2 tablets twice daily with water.',
      price: 240,
      imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
      category: 'Vati (Tablets)',
      doshaType: 'KAPHA' as const,
      inventoryCount: 30,
      isActive: true,
      isFeatured: false,
    }
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: prod,
    });
  }
  console.log(`✅ ${products.length} products seeded successfully!`);

  console.log('🎉 Seeding finished.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
