const bcrypt = require('bcryptjs');
const sequelize = require('../config/db');
const { User, Product } = require('../models');

const products = [
  {
    name: 'Quantum Sound Wireless Headphones',
    description: 'Experience pure audio bliss with active noise cancellation, 40-hour battery life, and spatial audio support. Sleek carbon fiber finish.',
    price: 199.99,
    category: 'Electronics',
    stock: 15,
    image: 'headphones'
  },
  {
    name: 'Chrono Lux Smartwatch',
    description: 'A premium smartwatch featuring an AMOLED display, continuous heart rate tracking, sleep analysis, GPS, and a water-resistant stainless steel body.',
    price: 249.50,
    category: 'Electronics',
    stock: 8,
    image: 'smartwatch'
  },
  {
    name: 'Nebula Pro Projector',
    description: 'Transform your living room with 4K UHD resolution, 2000 ANSI lumens, built-in dual Dolby speakers, and smart TV streaming apps pre-installed.',
    price: 599.00,
    category: 'Electronics',
    stock: 5,
    image: 'projector'
  },
  {
    name: 'Urban Explorer Backpack',
    description: 'Weatherproof, modular design with a dedicated 16-inch laptop compartment, hidden anti-theft pockets, and an integrated USB charging port.',
    price: 89.95,
    category: 'Fashion',
    stock: 25,
    image: 'backpack'
  },
  {
    name: 'Classic Minimalist Leather Watch',
    description: 'Italian leather strap combined with a brushed gunmetal casing. Japanese quartz movement, water-resistant up to 50 meters.',
    price: 120.00,
    category: 'Fashion',
    stock: 12,
    image: 'watch'
  },
  {
    name: 'Aero Ergonomic Desk Chair',
    description: 'Breathable mesh back, adjustable lumbar support, 3D armrests, and pneumatic height adjustment. Engineered for all-day comfort.',
    price: 320.00,
    category: 'Home Decor',
    stock: 10,
    image: 'chair'
  },
  {
    name: 'Minimalist Ceramic Vase Set',
    description: 'Set of three hand-finished stoneware vases in neutral matte tones. Perfect for dried flowers, pampas grass, or standalone display.',
    price: 45.00,
    category: 'Home Decor',
    stock: 30,
    image: 'vase'
  },
  {
    name: 'FlexFit Kettlebell Set',
    description: 'Includes 10lb, 15lb, and 20lb cast iron kettlebells coated in smooth, floor-protective neoprene. Color-coded handles for easy selection.',
    price: 75.00,
    category: 'Fitness',
    stock: 18,
    image: 'kettlebell'
  }
];

async function seed() {
  try {
    console.log('Testing database connection...');
    await sequelize.authenticate();
    console.log('Database connected successfully. Synchronizing database models (force: true)...');
    
    // Sync database (recreates tables, wipes existing data)
    await sequelize.sync({ force: true });
    console.log('Database tables recreated.');

    // Seed Users
    console.log('Creating default user accounts...');
    const adminPassword = await bcrypt.hash('adminpassword', 10);
    const userPassword = await bcrypt.hash('userpassword', 10);

    await User.create({
      username: 'admin',
      email: 'admin@shop.com',
      password: adminPassword,
      role: 'admin'
    });

    await User.create({
      username: 'john_doe',
      email: 'user@shop.com',
      password: userPassword,
      role: 'user'
    });

    console.log('Default accounts created successfully:');
    console.log(' - Admin: admin@shop.com | password: adminpassword');
    console.log(' - User:  user@shop.com  | password: userpassword');

    // Seed Products
    console.log('Seeding products catalog...');
    await Product.bulkCreate(products);
    console.log(`Seeded ${products.length} products.`);

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('CRITICAL: Seeding script failed:', error.message);
    process.exit(1);
  }
}

seed();
