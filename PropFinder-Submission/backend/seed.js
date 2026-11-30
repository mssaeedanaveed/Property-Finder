import dns from 'dns';
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './models/User.js';
import Property from './models/Property.js';
import Favorite from './models/Favorite.js';
import SavedSearch from './models/SavedSearch.js';
import Inquiry from './models/Inquiry.js';

const demoUsers = [
  {
    name: 'System Administrator',
    email: 'admin@propfinder.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '+92 300 0000001',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Ahmed Khan',
    email: 'agent1@propfinder.com',
    password: 'Agent@123',
    role: 'agent',
    phone: '+92 321 5551234',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Sarah Ali',
    email: 'agent2@propfinder.com',
    password: 'Agent@123',
    role: 'agent',
    phone: '+92 333 7778899',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Ali Hassan',
    email: 'buyer@propfinder.com',
    password: 'Buyer@123',
    role: 'buyer',
    phone: '+92 345 1112233',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  },
];

const sampleProperties = [
  {
    title: 'Modern 1 Kanal Luxury Villa in DHA Phase 6',
    description: 'Breathtaking Spanish design 1 Kanal villa featuring 5 spacious master bedrooms with attached Italian tiled baths, designer kitchen with European appliances, servant quarters, home theatre, swimming pool, and landscaped lush garden. Located in the most prestigious sector of DHA Phase 6.',
    price: 85000000, // 8.5 Crore PKR
    propertyType: 'house',
    listingType: 'sale',
    city: 'Lahore',
    address: 'Sector C, Phase 6, DHA, Lahore',
    bedrooms: 5,
    bathrooms: 6,
    area: 4500,
    areaUnit: 'sqft',
    amenities: ['Swimming Pool', 'Garden', 'Security', 'Parking', 'Air Conditioning', 'Heating', 'Servant Quarter', 'Balcony'],
    images: [
      { url: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_v1' },
      { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_v2' },
      { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_v3' },
    ],
    location: {
      type: 'Point',
      coordinates: [74.4532, 31.4704], // [lng, lat]
    },
    status: 'approved',
    featured: true,
  },
  {
    title: 'Penthouse with Panoramic Margalla Hills View',
    description: 'Ultra-exclusive 3-bedroom duplex penthouse offering unmatched vistas of the Margalla Hills. Premium marble flooring, smart home automation system, private terrace with barbecue deck, and dedicated 2 underground parking bays.',
    price: 45000000, // 4.5 Crore PKR
    propertyType: 'apartment',
    listingType: 'sale',
    city: 'Islamabad',
    address: 'Sector F-11/1, Islamabad',
    bedrooms: 3,
    bathrooms: 4,
    area: 3200,
    areaUnit: 'sqft',
    amenities: ['Elevator', 'Security', 'Balcony', 'Gym', 'Parking', 'Air Conditioning', 'Heating', 'Furnished'],
    images: [
      { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_p1' },
      { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_p2' },
    ],
    location: {
      type: 'Point',
      coordinates: [72.9868, 33.6844],
    },
    status: 'approved',
    featured: true,
  },
  {
    title: 'Contemporary 2-Bed Furnished Apartment for Rent',
    description: 'Fully furnished serviced 2-bedroom apartment with sea view in Clifton Block 2. Walking distance to leading malls, restaurants, and beach boulevard. Complete 24/7 power backup and high-speed elevators.',
    price: 180000, // 180K PKR / month
    propertyType: 'apartment',
    listingType: 'rent',
    city: 'Karachi',
    address: 'Block 2, Clifton, Karachi',
    bedrooms: 2,
    bathrooms: 2,
    area: 1450,
    areaUnit: 'sqft',
    amenities: ['Furnished', 'Elevator', 'Security', 'Gym', 'Air Conditioning', 'Parking'],
    images: [
      { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_a1' },
      { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_a2' },
    ],
    location: {
      type: 'Point',
      coordinates: [67.0311, 24.8138],
    },
    status: 'approved',
    featured: true,
  },
  {
    title: 'Prime Commercial Corner Plaza in Blue Area',
    description: 'Four-storey corporate office building located in the vibrant Blue Area commercial hub. Ideal for corporate headquarters, software houses, or multinational banks. Features modern glass facade, dual elevators, and basement parking.',
    price: 320000000, // 32 Crore PKR
    propertyType: 'commercial',
    listingType: 'sale',
    city: 'Islamabad',
    address: 'Jinnah Avenue, Blue Area, Islamabad',
    bedrooms: 0,
    bathrooms: 8,
    area: 12000,
    areaUnit: 'sqft',
    amenities: ['Elevator', 'Parking', 'Security', 'Air Conditioning'],
    images: [
      { url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_c1' },
      { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_c2' },
    ],
    location: {
      type: 'Point',
      coordinates: [73.0715, 33.7121],
    },
    status: 'approved',
    featured: true,
  },
  {
    title: '500 Sq Yards Residential Plot in DHA Phase 8',
    description: 'Ready to build prime corner residential plot facing a community park. All utility dues cleared, underground cabling, immediate possession available. Exceptional capital appreciation potential.',
    price: 55000000, // 5.5 Crore PKR
    propertyType: 'plot',
    listingType: 'sale',
    city: 'Karachi',
    address: 'Zone B, Phase 8, DHA, Karachi',
    bedrooms: 0,
    bathrooms: 0,
    area: 4500,
    areaUnit: 'sqft',
    amenities: ['Security', 'Park View'],
    images: [
      { url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_pl1' },
      { url: 'https://images.unsplash.com/photo-1524813686514-a57563d77d66?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_pl2' },
    ],
    location: {
      type: 'Point',
      coordinates: [67.0732, 24.7892],
    },
    status: 'approved',
    featured: false,
  },
  {
    title: 'Charming 10 Marla Family House in Bahria Town',
    description: 'Double storey house with 4 bedrooms, 2 stylish American kitchens, separate drawing and dining rooms, rooftop terrace, and car porch for 2 SUVs. Located in a secure gated community with 24/7 power backup.',
    price: 32000000, // 3.2 Crore PKR
    propertyType: 'house',
    listingType: 'sale',
    city: 'Rawalpindi',
    address: 'Sector B, Bahria Town Phase 4, Rawalpindi',
    bedrooms: 4,
    bathrooms: 5,
    area: 2250,
    areaUnit: 'sqft',
    amenities: ['Parking', 'Garden', 'Security', 'Balcony', 'Heating'],
    images: [
      { url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_h1' },
      { url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_h2' },
    ],
    location: {
      type: 'Point',
      coordinates: [73.1042, 33.5358],
    },
    status: 'approved',
    featured: true,
  },
  {
    title: 'Luxury 3-Bed Apartment for Rent in Gulberg III',
    description: 'Fully air-conditioned 3-bedroom apartment with wooden floors, custom lighting, maid room, and top-tier security. Walking distance to MM Alam Road and Liberty Market.',
    price: 220000, // 220K PKR / month
    propertyType: 'apartment',
    listingType: 'rent',
    city: 'Lahore',
    address: 'Near MM Alam Road, Gulberg III, Lahore',
    bedrooms: 3,
    bathrooms: 3,
    area: 2100,
    areaUnit: 'sqft',
    amenities: ['Elevator', 'Security', 'Parking', 'Air Conditioning', 'Gym'],
    images: [
      { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_g1' },
      { url: 'https://images.unsplash.com/photo-1502005229762-ee152da7c5d6?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_g2' },
    ],
    location: {
      type: 'Point',
      coordinates: [74.3486, 31.5126],
    },
    status: 'approved',
    featured: false,
  },
  {
    title: 'Executive Office Space in D-Ground Commercial Area',
    description: 'Spacious 2,500 sqft furnished office floor with executive cabins, reception lobby, conference room, and high-speed internet infrastructure. Excellent footfall and accessibility.',
    price: 150000, // 150K PKR / month
    propertyType: 'commercial',
    listingType: 'rent',
    city: 'Faisalabad',
    address: 'Main Boulevard, D-Ground, Peoples Colony No 1, Faisalabad',
    bedrooms: 0,
    bathrooms: 2,
    area: 2500,
    areaUnit: 'sqft',
    amenities: ['Elevator', 'Security', 'Air Conditioning', 'Parking'],
    images: [
      { url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_o1' },
    ],
    location: {
      type: 'Point',
      coordinates: [73.0978, 31.4118],
    },
    status: 'approved',
    featured: false,
  },
  {
    title: 'Spacious 2 Kanal Architect-Built Bungalow in F-7',
    description: 'Stately diplomatic enclave residence with heated indoor pool, landscaped formal lawn, sauna, 6 suites, elevator, and guard post. Built according to highest international seismic standards.',
    price: 210000000, // 21 Crore PKR
    propertyType: 'house',
    listingType: 'sale',
    city: 'Islamabad',
    address: 'Sector F-7/2, Islamabad',
    bedrooms: 6,
    bathrooms: 7,
    area: 9000,
    areaUnit: 'sqft',
    amenities: ['Swimming Pool', 'Garden', 'Elevator', 'Security', 'Parking', 'Heating', 'Air Conditioning', 'Furnished'],
    images: [
      { url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_b1' },
      { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_b2' },
    ],
    location: {
      type: 'Point',
      coordinates: [73.0527, 33.7215],
    },
    status: 'pending', // Pending review for admin demonstration
    featured: false,
  },
  {
    title: 'Brand New 1-Bed Studio Apartment for Young Professionals',
    description: 'Compact, energy-efficient modern studio apartment with fitted wardrobes, modular kitchenette, and 24-hour concierge. Low maintenance costs with dedicated parking.',
    price: 75000, // 75K PKR / month
    propertyType: 'apartment',
    listingType: 'rent',
    city: 'Islamabad',
    address: 'E-11/2 Multi Gardens, Islamabad',
    bedrooms: 1,
    bathrooms: 1,
    area: 650,
    areaUnit: 'sqft',
    amenities: ['Elevator', 'Security', 'Parking', 'Balcony'],
    images: [
      { url: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_s1' },
    ],
    location: {
      type: 'Point',
      coordinates: [72.9754, 33.7011],
    },
    status: 'approved',
    featured: false,
  },
  {
    title: '1 Kanal Commercial Plot on Ring Road',
    description: 'High visibility commercial corner plot situated on the primary transit route. Ideal for hotel, hospital, educational institute, or commercial plaza.',
    price: 95000000, // 9.5 Crore PKR
    propertyType: 'plot',
    listingType: 'sale',
    city: 'Lahore',
    address: 'Near Kamahan Interchange, Ring Road, Lahore',
    bedrooms: 0,
    bathrooms: 0,
    area: 4500,
    areaUnit: 'sqft',
    amenities: ['Security', 'Parking'],
    images: [
      { url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_cp1' },
    ],
    location: {
      type: 'Point',
      coordinates: [74.3972, 31.4428],
    },
    status: 'pending', // Another pending submission
    featured: false,
  },
  {
    title: 'Colonial Style 500 Sq Yd House in Bath Island',
    description: 'Magnificent heritage-infused residence in quiet Bath Island cul-de-sac. High ceilings, teak wood detailing, expansive lawn with century-old trees, and 4 large bedrooms.',
    price: 110000000,
    propertyType: 'house',
    listingType: 'sale',
    city: 'Karachi',
    address: 'Bath Island, Clifton, Karachi',
    bedrooms: 4,
    bathrooms: 4,
    area: 4500,
    areaUnit: 'sqft',
    amenities: ['Garden', 'Parking', 'Security', 'Balcony', 'Servant Quarter'],
    images: [
      { url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80', publicId: 'sample_bi1' },
    ],
    location: {
      type: 'Point',
      coordinates: [67.0264, 24.8329],
    },
    status: 'approved',
    featured: true,
  },
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI is not set in environment!');
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('Connected to MongoDB successfully.\n');

    console.log('--- Step 1: Processing Demo Users (Non-Destructive) ---');
    const userMap = {};
    let usersCreated = 0;
    let usersExisted = 0;

    for (const u of demoUsers) {
      const existing = await User.findOne({ email: u.email });
      if (existing) {
        userMap[u.email] = existing;
        usersExisted++;
        console.log(`  ℹ️ User already exists: ${u.email} (${existing.role})`);
      } else {
        const created = await User.create(u);
        userMap[u.email] = created;
        usersCreated++;
        console.log(`  ✅ Created user: ${u.email} (${u.role})`);
      }
    }

    const admin = userMap['admin@propfinder.com'];
    const agent1 = userMap['agent1@propfinder.com'];
    const agent2 = userMap['agent2@propfinder.com'];
    const buyer = userMap['buyer@propfinder.com'];

    console.log('\n--- Step 2: Processing Sample Properties (Idempotent) ---');
    const propertyList = [];
    let propertiesCreated = 0;
    let propertiesExisted = 0;

    for (let i = 0; i < sampleProperties.length; i++) {
      const propData = sampleProperties[i];
      const existingProp = await Property.findOne({
        title: propData.title,
        city: propData.city,
      });

      if (existingProp) {
        propertyList.push(existingProp);
        propertiesExisted++;
        console.log(`  ℹ️ Property already exists: "${propData.title}" in ${propData.city}`);
      } else {
        const assignedAgent = (i % 2 === 0 ? agent1 : agent2) || admin;
        const newProp = await Property.create({
          ...propData,
          agent: assignedAgent ? assignedAgent._id : admin._id,
        });
        propertyList.push(newProp);
        propertiesCreated++;
        console.log(`  ✅ Created property: "${newProp.title}" (${newProp.city})`);
      }
    }

    console.log('\n--- Step 3: Processing Sample Favorites (Idempotent) ---');
    let favoritesCreated = 0;
    let favoritesExisted = 0;

    if (buyer && propertyList.length >= 2) {
      const targetProps = [propertyList[0], propertyList[1]];
      for (const target of targetProps) {
        if (!target) continue;
        const existingFav = await Favorite.findOne({
          user: buyer._id,
          property: target._id,
        });

        if (existingFav) {
          favoritesExisted++;
          console.log(`  ℹ️ Favorite already exists: ${buyer.email} -> "${target.title}"`);
        } else {
          await Favorite.create({
            user: buyer._id,
            property: target._id,
          });
          favoritesCreated++;
          console.log(`  ✅ Created favorite: ${buyer.email} -> "${target.title}"`);
        }
      }
    }

    console.log('\n--- Step 4: Processing Sample Saved Search (Idempotent) ---');
    let searchesCreated = 0;
    let searchesExisted = 0;

    if (buyer) {
      const searchName = 'Luxury Islamabad Apartments';
      const existingSearch = await SavedSearch.findOne({
        user: buyer._id,
        name: searchName,
      });

      if (existingSearch) {
        searchesExisted++;
        console.log(`  ℹ️ Saved search already exists: "${searchName}"`);
      } else {
        await SavedSearch.create({
          user: buyer._id,
          name: searchName,
          filters: {
            city: 'Islamabad',
            propertyType: 'apartment',
            listingType: 'sale',
            minPrice: 30000000,
            maxPrice: 60000000,
          },
        });
        searchesCreated++;
        console.log(`  ✅ Created saved search: "${searchName}"`);
      }
    }

    console.log('\n--- Step 5: Processing Sample Inquiries (Idempotent) ---');
    let inquiriesCreated = 0;
    let inquiriesExisted = 0;

    if (propertyList.length > 0 && buyer) {
      const sampleInquiries = [
        {
          name: buyer.name,
          email: buyer.email,
          phone: buyer.phone,
          message: 'Hello, I am interested in scheduling a weekend viewing for this property. Is Saturday 3 PM available?',
          property: propertyList[0]._id,
          agent: propertyList[0].agent,
          user: buyer._id,
          status: 'new',
        },
        ...(propertyList.length > 2
          ? [
              {
                name: 'Hamza Tariq',
                email: 'hamza@example.com',
                phone: '+92 301 9876543',
                message: 'Can you please confirm if the price is negotiable and what the monthly maintenance charges are?',
                property: propertyList[2]._id,
                agent: propertyList[2].agent,
                status: 'read',
              },
            ]
          : []),
      ];

      for (const inqData of sampleInquiries) {
        const existingInq = await Inquiry.findOne({
          property: inqData.property,
          email: inqData.email,
          message: inqData.message,
        });

        if (existingInq) {
          inquiriesExisted++;
          console.log(`  ℹ️ Inquiry already exists from ${inqData.email}`);
        } else {
          await Inquiry.create(inqData);
          inquiriesCreated++;
          console.log(`  ✅ Created inquiry from ${inqData.email}`);
        }
      }
    }

    console.log('\n=============================================');
    console.log('🎉 SEEDING PROCESS COMPLETED SAFELY');
    console.log('=============================================');
    console.log(`Users:          ${usersCreated} created, ${usersExisted} already existed`);
    console.log(`Properties:     ${propertiesCreated} created, ${propertiesExisted} already existed`);
    console.log(`Favorites:      ${favoritesCreated} created, ${favoritesExisted} already existed`);
    console.log(`Saved Searches: ${searchesCreated} created, ${searchesExisted} already existed`);
    console.log(`Inquiries:      ${inquiriesCreated} created, ${inquiriesExisted} already existed`);
    console.log('=============================================');
    console.log('Demo Accounts available:');
    console.log('1. Admin: admin@propfinder.com / Admin@123');
    console.log('2. Agent 1: agent1@propfinder.com / Agent@123 (Ahmed Khan)');
    console.log('3. Agent 2: agent2@propfinder.com / Agent@123 (Sarah Ali)');
    console.log('4. Buyer: buyer@propfinder.com / Buyer@123 (Ali Hassan)');
    console.log('=============================================\n');
  } catch (err) {
    console.error('❌ Seed Error:', err.message);
    process.exitCode = 1;
  } finally {
    try {
      await mongoose.disconnect();
      console.log('MongoDB connection closed.');
    } catch (e) {}
  }
};

seedDB();
