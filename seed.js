const mongoose = require('mongoose');
const User = require('./models/User');
const Medicine = require('./models/Medicine');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    console.log('Attempting to connect to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmaflow');
    console.log('✅ Connected to MongoDB successfully');

    // Clear existing data
    await User.deleteMany({});
    await Medicine.deleteMany({});
    console.log('Cleared existing data');

    // Create sample users
    const users = await User.create([
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@cityclinic.com',
        clinic: 'City General Clinic',
        password: 'password123',
        role: 'admin'
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@healthcareplus.com',
        clinic: 'Healthcare Plus',
        password: 'password123',
        role: 'user'
      },
      {
        name: 'Dr. Emily Rodriguez',
        email: 'emily.rodriguez@medcenter.com',
        clinic: 'Medical Center',
        password: 'password123',
        role: 'user'
      }
    ]);
    console.log('Created sample users');

    // Create sample medicines for each user
    const medicines = [];

    // Sample medicines for user 1 (Dr. Sarah Johnson)
    medicines.push(
      ...[
        {
          user: users[0]._id,
          name: 'Metformin 500mg',
          category: 'Antidiabetic',
          unit: 'Tablets',
          quantity: 120,
          threshold: 50,
          expiry: new Date('2026-08-15'),
          batch: 'MET20240801',
          supplier: 'GlaxoSmithKline',
          reorder: 200
        },
        {
          user: users[0]._id,
          name: 'Amlodipine 5mg',
          category: 'Antihypertensive',
          unit: 'Tablets',
          quantity: 85,
          threshold: 30,
          expiry: new Date('2026-06-20'),
          batch: 'AML20240715',
          supplier: 'Pfizer',
          reorder: 150
        },
        {
          user: users[0]._id,
          name: 'Amoxicillin 250mg',
          category: 'Antibiotic',
          unit: 'Capsules',
          quantity: 200,
          threshold: 40,
          expiry: new Date('2026-12-10'),
          batch: 'AMX20240905',
          supplier: 'Sun Pharmaceutical',
          reorder: 300
        },
        {
          user: users[0]._id,
          name: 'Paracetamol 650mg',
          category: 'Analgesic',
          unit: 'Tablets',
          quantity: 300,
          threshold: 60,
          expiry: new Date('2027-02-28'),
          batch: 'PAR20241012',
          supplier: 'MedPharma Ltd',
          reorder: 400
        },
        {
          user: users[0]._id,
          name: 'Pantoprazole 40mg',
          category: 'Antacid',
          unit: 'Tablets',
          quantity: 45,
          threshold: 30,
          expiry: new Date('2026-09-30'),
          batch: 'PAN20240820',
          supplier: 'Zydus Cadila',
          reorder: 120
        },
        {
          user: users[0]._id,
          name: 'Cetirizine 10mg',
          category: 'Antihistamine',
          unit: 'Tablets',
          quantity: 180,
          threshold: 40,
          expiry: new Date('2027-01-15'),
          batch: 'CET20241101',
          supplier: 'Lupin Ltd',
          reorder: 250
        },
        {
          user: users[0]._id,
          name: 'Insulin Glargine',
          category: 'Antidiabetic',
          unit: 'Vials',
          quantity: 8,
          threshold: 10,
          expiry: new Date('2026-03-01'), // Expired
          batch: 'INS20240110',
          supplier: 'Novo Nordisk',
          reorder: 20
        },
        {
          user: users[0]._id,
          name: 'Atorvastatin 10mg',
          category: 'Cardiovascular',
          unit: 'Tablets',
          quantity: 95,
          threshold: 30,
          expiry: new Date('2026-11-22'),
          batch: 'ATO20240918',
          supplier: 'Ranbaxy',
          reorder: 150
        },
        {
          user: users[0]._id,
          name: 'Salbutamol Inhaler',
          category: 'Respiratory',
          unit: 'Units',
          quantity: 12,
          threshold: 8,
          expiry: new Date('2026-07-30'),
          batch: 'SAL20240808',
          supplier: 'GSK',
          reorder: 25
        },
        {
          user: users[0]._id,
          name: 'Vitamin D3 1000IU',
          category: 'Vitamin / Supplement',
          unit: 'Tablets',
          quantity: 220,
          threshold: 50,
          expiry: new Date('2027-05-10'),
          batch: 'VIT20241205',
          supplier: 'Abbott',
          reorder: 300
        }
      ]
    );

    // Sample medicines for user 2 (Dr. Michael Chen)
    medicines.push(
      ...[
        {
          user: users[1]._id,
          name: 'Ibuprofen 400mg',
          category: 'Analgesic',
          unit: 'Tablets',
          quantity: 150,
          threshold: 40,
          expiry: new Date('2026-10-05'),
          batch: 'IBU20240920',
          supplier: 'Cipla',
          reorder: 200
        },
        {
          user: users[1]._id,
          name: 'Losartan 50mg',
          category: 'Antihypertensive',
          unit: 'Tablets',
          quantity: 75,
          threshold: 25,
          expiry: new Date('2026-08-12'),
          batch: 'LOS20240825',
          supplier: 'Torrent Pharma',
          reorder: 100
        },
        {
          user: users[1]._id,
          name: 'Azithromycin 250mg',
          category: 'Antibiotic',
          unit: 'Tablets',
          quantity: 60,
          threshold: 20,
          expiry: new Date('2026-05-18'),
          batch: 'AZI20240630',
          supplier: 'Dr. Reddy\'s',
          reorder: 80
        }
      ]
    );

    // Sample medicines for user 3 (Dr. Emily Rodriguez)
    medicines.push(
      ...[
        {
          user: users[2]._id,
          name: 'Omeprazole 20mg',
          category: 'Antacid',
          unit: 'Capsules',
          quantity: 90,
          threshold: 30,
          expiry: new Date('2026-11-08'),
          batch: 'OME20241015',
          supplier: 'AstraZeneca',
          reorder: 120
        },
        {
          user: users[2]._id,
          name: 'Folic Acid 5mg',
          category: 'Vitamin / Supplement',
          unit: 'Tablets',
          quantity: 200,
          threshold: 50,
          expiry: new Date('2027-03-20'),
          batch: 'FOL20250102',
          supplier: 'USV Ltd',
          reorder: 250
        }
      ]
    );

    await Medicine.insertMany(medicines);
    console.log(`Created ${medicines.length} sample medicines`);

    console.log('Database seeded successfully!');
    console.log('\nSample Login Credentials:');
    users.forEach(user => {
      console.log(`Email: ${user.email} | Password: password123 | Clinic: ${user.clinic}`);
    });

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run the seed function
seedDatabase();