import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create Categories
  const catGuides = await prisma.category.upsert({
    where: { name: 'Guides' },
    update: {},
    create: { name: 'Guides', icon: '🧭' },
  });

  const catEvents = await prisma.category.upsert({
    where: { name: 'Events' },
    update: {},
    create: { name: 'Events', icon: '🎭' },
  });

  const catServices = await prisma.category.upsert({
    where: { name: 'Services' },
    update: {},
    create: { name: 'Services', icon: '🛎️' },
  });

  const catPeople = await prisma.category.upsert({
    where: { name: 'Meet People' },
    update: {},
    create: { name: 'Meet People', icon: '👥' },
  });

  // Create Users
  const password = await bcrypt.hash('password123', 10);

  const businessUser = await prisma.user.upsert({
    where: { email: 'business@explora.com' },
    update: {},
    create: {
      email: 'business@explora.com',
      password,
      name: 'Alice Business',
      role: 'BUSINESS',
      businessName: 'Explora Premium Hosts',
      businessDescription: 'Curating the best experiences across the city.',
    },
  });

  const regularUser = await prisma.user.upsert({
    where: { email: 'user@explora.com' },
    update: {},
    create: {
      email: 'user@explora.com',
      password,
      name: 'Bob Explorer',
      role: 'USER',
    },
  });

  // Create Locations
  const locations = [
    // Featured Candidates
    {
      title: 'Sunset Walking Tour',
      description: 'Experience the city at golden hour with our expert guides. Walk through historic downtown and enjoy breathtaking sunset views.',
      price: 25.0, lat: 51.5074, lng: -0.1278, status: 'AVAILABLE', categoryId: catGuides.id,
      images: ['https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=800&auto=format&fit=crop'],
    },
    {
      title: 'Street Art Experience',
      description: 'Discover the hidden art scenes in the underground tunnels and vibrant streets. A unique cultural experience showcasing emerging local talent.',
      price: 0, lat: 51.5154, lng: -0.093, status: 'AVAILABLE', categoryId: catEvents.id,
      images: ['https://images.unsplash.com/photo-1561214115-f2f134cc4912?q=80&w=800&auto=format&fit=crop'],
    },
    {
      title: 'Food Market Tour',
      description: 'Taste the best local delicacies and learn about the city\'s culinary history in this immersive 3-hour walking food tour.',
      price: 35.0, lat: 51.5033, lng: -0.091, status: 'AVAILABLE', categoryId: catGuides.id,
      images: ['https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop'],
    },
    
    // Happening Now Candidates
    {
      title: 'Open Mic Night',
      description: 'Join us at The Crown Pub for a night of incredible local acoustic talent, poetry, and stand-up comedy.',
      price: 5.0, lat: 51.5140, lng: -0.118, status: 'AVAILABLE', categoryId: catEvents.id,
      images: ['https://images.unsplash.com/photo-1516280440502-1c6d32832168?q=80&w=800&auto=format&fit=crop'],
    },
    {
      title: 'Pop-up Gallery: "Neon Dreams"',
      description: 'A one-night only immersive neon light installation in an abandoned warehouse.',
      price: 12.0, lat: 51.5220, lng: -0.071, status: 'AVAILABLE', categoryId: catEvents.id,
      images: ['https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop'],
    },
    
    // Trending / Meet People / Services
    {
      title: 'Yoga at Dawn',
      description: 'Start your day with a peaceful, beginner-friendly yoga session overlooking the river.',
      price: 0, lat: 51.5033, lng: -0.1195, status: 'AVAILABLE', categoryId: catPeople.id,
      images: ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop'],
    },
    {
      title: 'Photography Walk',
      description: 'Bring your camera or phone! We\'ll walk around the architectural highlights of the city and share photography tips.',
      price: 15.0, lat: 51.5098, lng: -0.1180, status: 'AVAILABLE', categoryId: catPeople.id,
      images: ['https://images.unsplash.com/photo-1516961642265-531546e84af2?q=80&w=800&auto=format&fit=crop'],
    },
    {
      title: 'Live Jazz Night',
      description: 'Smooth jazz, great cocktails, and a relaxing atmosphere at The Blue Note.',
      price: 10.0, lat: 51.5115, lng: -0.1335, status: 'AVAILABLE', categoryId: catEvents.id,
      images: ['https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=800&auto=format&fit=crop'],
    },
    {
      title: 'City Bikes Rental',
      description: 'Rent premium city bikes by the hour. Helmets and locks included. Pickup from central station.',
      price: 8.0, lat: 51.5020, lng: -0.1130, status: 'AVAILABLE', categoryId: catServices.id,
      images: ['https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?q=80&w=800&auto=format&fit=crop'],
    },
    {
      title: 'Coffee & Chat',
      description: 'New to the city? Let\'s grab a coffee, talk about tech, and explore local cafés together.',
      price: 0, lat: 51.5089, lng: -0.1250, status: 'AVAILABLE', categoryId: catPeople.id,
      images: ['https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=800&auto=format&fit=crop'],
    },
  ];

  for (const loc of locations) {
    // Only create if it doesn't exist to prevent duplicates if seed runs multiple times
    const existing = await prisma.location.findFirst({ where: { title: loc.title } });
    if (!existing) {
      await prisma.location.create({
        data: {
          ...loc,
          userId: businessUser.id,
          // Add some fake reviews to some locations
          reviews: {
            create: loc.price > 0 ? [
              { userId: regularUser.id, rating: 5, comment: 'Absolutely amazing!' },
              { userId: regularUser.id, rating: 4, comment: 'Great experience.' }
            ] : []
          }
        },
      });
    }
  }

  console.log('Database seeded successfully with Discover content!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
