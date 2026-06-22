import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

import { User } from '../models/User';
import { Department } from '../models/Department';
import { ComplaintCategory } from '../models/ComplaintCategory';
import { Complaint } from '../models/Complaint';
import { ComplaintHistory } from '../models/ComplaintHistory';
import { ComplaintAssignment } from '../models/ComplaintAssignment';
import { Evidence } from '../models/Evidence';
import { Notification } from '../models/Notification';
import { AuditLog } from '../models/AuditLog';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cm_grievance';

const DELHI_DISTRICTS = [
  'New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi',
  'North West Delhi', 'South West Delhi', 'Central Delhi', 'North East Delhi', 'Shahdara'
];

const DELHI_LOCATIONS = [
  { address: 'Connaught Place, New Delhi', lat: 28.6315, lng: 77.2167, district: 'New Delhi' },
  { address: 'Karol Bagh, New Delhi', lat: 28.6519, lng: 77.1907, district: 'Central Delhi' },
  { address: 'Rohini Sector 3, Delhi', lat: 28.7495, lng: 77.0753, district: 'North West Delhi' },
  { address: 'Dwarka Sector 12, Delhi', lat: 28.5921, lng: 77.0460, district: 'South West Delhi' },
  { address: 'Lajpat Nagar, South Delhi', lat: 28.5672, lng: 77.2432, district: 'South Delhi' },
  { address: 'Shahdara, East Delhi', lat: 28.6692, lng: 77.2884, district: 'Shahdara' },
  { address: 'Preet Vihar, East Delhi', lat: 28.6428, lng: 77.2960, district: 'East Delhi' },
  { address: 'Pitampura, North Delhi', lat: 28.7051, lng: 77.1337, district: 'North West Delhi' },
  { address: 'Vasant Kunj, South Delhi', lat: 28.5244, lng: 77.1594, district: 'South West Delhi' },
  { address: 'Mustafabad, North East Delhi', lat: 28.7200, lng: 77.2800, district: 'North East Delhi' },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Department.deleteMany({}),
      ComplaintCategory.deleteMany({}),
      Complaint.deleteMany({}),
      ComplaintHistory.deleteMany({}),
      ComplaintAssignment.deleteMany({}),
      Evidence.deleteMany({}),
      Notification.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
    console.log('🧹 Cleared existing data');

    // Create Departments
    const depts = await Department.insertMany([
      { name: 'PWD (Public Works Department)', description: 'Roads, bridges, and public infrastructure', contactEmail: 'pwd@delhi.gov.in', contactPhone: '011-23890000' },
      { name: 'Jal Board', description: 'Water supply and drainage', contactEmail: 'jalboard@delhi.gov.in', contactPhone: '1916' },
      { name: 'MCD (Municipal Corporation)', description: 'Sanitation, garbage, and civic amenities', contactEmail: 'mcd@delhi.gov.in', contactPhone: '1533' },
      { name: 'BSES / Electricity', description: 'Power supply and electrical infrastructure', contactEmail: 'bses@delhi.gov.in', contactPhone: '19123' },
      { name: 'Delhi Transport', description: 'Public transport and traffic', contactEmail: 'transport@delhi.gov.in', contactPhone: '011-41400900' },
      { name: 'Health Department', description: 'Public health and hospital services', contactEmail: 'health@delhi.gov.in', contactPhone: '104' },
    ]);
    console.log(`✅ Created ${depts.length} departments`);

    // Create Categories
    const categories = await ComplaintCategory.insertMany([
      { categoryName: 'Roads & Potholes', description: 'Damaged roads, potholes, speed breakers', departmentId: depts[0]._id, priorityDefault: 'high' },
      { categoryName: 'Footpath / Pavement', description: 'Broken footpaths, encroachments', departmentId: depts[0]._id, priorityDefault: 'medium' },
      { categoryName: 'Water Supply', description: 'No water, contaminated water, pipeline leakage', departmentId: depts[1]._id, priorityDefault: 'critical' },
      { categoryName: 'Drainage / Sewage', description: 'Blocked drains, overflowing sewage', departmentId: depts[1]._id, priorityDefault: 'high' },
      { categoryName: 'Garbage Collection', description: 'Missed garbage pickup, overflowing bins', departmentId: depts[2]._id, priorityDefault: 'medium' },
      { categoryName: 'Street Light', description: 'Non-working streetlights', departmentId: depts[3]._id, priorityDefault: 'medium' },
      { categoryName: 'Power Outage', description: 'Electricity supply issues', departmentId: depts[3]._id, priorityDefault: 'high' },
      { categoryName: 'Bus Stop / Route', description: 'Bus stop issues, route problems', departmentId: depts[4]._id, priorityDefault: 'low' },
      { categoryName: 'Hospital Services', description: 'Complaints about hospital services', departmentId: depts[5]._id, priorityDefault: 'critical' },
      { categoryName: 'Tree Fallen', description: 'Fallen trees blocking roads', departmentId: depts[0]._id, priorityDefault: 'critical' },
    ]);
    console.log(`✅ Created ${categories.length} categories`);

    // Hash password
    const hash = await bcrypt.hash('Admin@1234', 12);
    const officerHash = await bcrypt.hash('Officer@1234', 12);
    const citizenHash = await bcrypt.hash('Citizen@1234', 12);

    // Create Users
    const adminUser = await User.create({
      fullName: 'System Administrator',
      email: 'admin@cmgrid.gov.in',
      phone: '9000000001',
      passwordHash: hash,
      role: 'super_admin',
      isActive: true,
    });

    const cmUser = await User.create({
      fullName: 'Chief Minister Office',
      email: 'cm@delhi.gov.in',
      phone: '9000000002',
      passwordHash: hash,
      role: 'cm_office',
      isActive: true,
    });

    const managers = await User.insertMany([
      { fullName: 'Rajesh Kumar Sharma', email: 'manager.pwd@delhi.gov.in', phone: '9111111101', passwordHash: hash, role: 'manager', departmentId: depts[0]._id, isActive: true },
      { fullName: 'Priya Mehta', email: 'manager.jalboard@delhi.gov.in', phone: '9111111102', passwordHash: hash, role: 'manager', departmentId: depts[1]._id, isActive: true },
      { fullName: 'Anil Verma', email: 'manager.mcd@delhi.gov.in', phone: '9111111103', passwordHash: hash, role: 'manager', departmentId: depts[2]._id, isActive: true },
    ]);

    const officers = await User.insertMany([
      { fullName: 'Ramesh Singh', email: 'officer.pwd1@delhi.gov.in', phone: '9222222201', passwordHash: officerHash, role: 'officer', departmentId: depts[0]._id, isActive: true },
      { fullName: 'Suresh Gupta', email: 'officer.pwd2@delhi.gov.in', phone: '9222222202', passwordHash: officerHash, role: 'officer', departmentId: depts[0]._id, isActive: true },
      { fullName: 'Meena Rani', email: 'officer.jal1@delhi.gov.in', phone: '9222222203', passwordHash: officerHash, role: 'officer', departmentId: depts[1]._id, isActive: true },
      { fullName: 'Deepak Joshi', email: 'officer.mcd1@delhi.gov.in', phone: '9222222204', passwordHash: officerHash, role: 'officer', departmentId: depts[2]._id, isActive: true },
      { fullName: 'Kavita Nair', email: 'officer.elec1@delhi.gov.in', phone: '9222222205', passwordHash: officerHash, role: 'officer', departmentId: depts[3]._id, isActive: true },
    ]);

    const citizens = await User.insertMany([
      { fullName: 'Amit Sharma', email: 'amit.sharma@gmail.com', phone: '9333333301', passwordHash: citizenHash, role: 'citizen', isActive: true },
      { fullName: 'Sunita Devi', email: 'sunita.devi@gmail.com', phone: '9333333302', passwordHash: citizenHash, role: 'citizen', isActive: true },
      { fullName: 'Ravi Kumar', email: 'ravi.kumar@gmail.com', phone: '9333333303', passwordHash: citizenHash, role: 'citizen', isActive: true },
      { fullName: 'Pooja Singh', email: 'pooja.singh@gmail.com', phone: '9333333304', passwordHash: citizenHash, role: 'citizen', isActive: true },
      { fullName: 'Mohammed Ali', email: 'mohammed.ali@gmail.com', phone: '9333333305', passwordHash: citizenHash, role: 'citizen', isActive: true },
    ]);
    console.log(`✅ Created users: 1 admin, 1 CM, ${managers.length} managers, ${officers.length} officers, ${citizens.length} citizens`);

    // Create Complaints
    const complaintData = [
      { title: 'Large pothole on main road causing accidents', description: 'A massive pothole has formed near the bus stop at Connaught Place. Multiple vehicles have been damaged. Urgent repair needed.', categoryIdx: 0, priorityOverride: 'critical', statusFlow: 'in_progress' },
      { title: 'No water supply for 3 days', description: 'Our colony in Rohini has not received water supply for the past 3 days. We are buying water tanks which is not affordable.', categoryIdx: 2, priorityOverride: 'critical', statusFlow: 'assigned' },
      { title: 'Overflowing garbage near school', description: 'Garbage bin near Sarvodaya School has been overflowing for a week. Children and residents are facing health hazards.', categoryIdx: 4, priorityOverride: 'high', statusFlow: 'resolved' },
      { title: '6 street lights not working in Dwarka', description: 'Multiple street lights in Dwarka Sector 12 are not working, creating safety hazards at night.', categoryIdx: 5, priorityOverride: 'medium', statusFlow: 'closed' },
      { title: 'Sewage overflow on residential road', description: 'The sewage pipeline has burst in Lajpat Nagar. Raw sewage is flowing on the road causing serious health hazards.', categoryIdx: 3, priorityOverride: 'critical', statusFlow: 'in_progress' },
      { title: 'Broken footpath causing pedestrian injuries', description: 'The footpath near Karol Bagh metro station is completely broken. Elderly people and children are at risk.', categoryIdx: 1, priorityOverride: 'medium', statusFlow: 'open' },
      { title: 'Power outage in entire Pitampura area', description: 'Our entire sector in Pitampura has been without electricity for 8 hours. No response from BSES.', categoryIdx: 6, priorityOverride: 'high', statusFlow: 'assigned' },
      { title: 'Fallen tree blocking main road', description: 'A large tree has fallen on the road near Vasant Kunj market, blocking traffic completely.', categoryIdx: 9, priorityOverride: 'critical', statusFlow: 'resolved' },
      { title: 'Contaminated water making residents sick', description: 'The water supplied to Shahdara colony is yellowish and foul-smelling. Several residents have fallen ill.', categoryIdx: 2, priorityOverride: 'critical', statusFlow: 'open' },
      { title: 'Garbage not collected for 5 days', description: 'MCD has not collected garbage in our area for 5 days. The street is full of waste.', categoryIdx: 4, priorityOverride: 'high', statusFlow: 'open' },
      { title: 'Road waterlogging during rains', description: 'The road gets completely waterlogged during any rainfall. Vehicles get stuck and residents cannot reach home.', categoryIdx: 0, priorityOverride: 'high', statusFlow: 'reopened' },
      { title: 'Hospital staff refuses to treat poor patients', description: 'Emergency room staff at the government hospital refused to treat a patient without bribe.', categoryIdx: 8, priorityOverride: 'critical', statusFlow: 'in_progress' },
      { title: 'Bus not running on route 764', description: 'Route 764 bus has been absent for the past week. Commuters are suffering.', categoryIdx: 7, priorityOverride: 'low', statusFlow: 'open' },
      { title: 'Water pipeline leaking for 10 days', description: 'Municipal water pipeline on our street has been leaking for 10 days. Huge wastage of water.', categoryIdx: 2, priorityOverride: 'high', statusFlow: 'assigned' },
      { title: 'Multiple potholes on school road', description: 'The road leading to 3 schools in East Delhi has multiple dangerous potholes. Urgently needs repair.', categoryIdx: 0, priorityOverride: 'high', statusFlow: 'in_progress' },
    ];

    const statusMap: Record<string, 'open' | 'assigned' | 'in_progress' | 'resolved' | 'reopened' | 'closed'> = {
      open: 'open', assigned: 'assigned', in_progress: 'in_progress',
      resolved: 'resolved', closed: 'closed', reopened: 'reopened'
    };

    for (let i = 0; i < complaintData.length; i++) {
      const cd = complaintData[i];
      const loc = DELHI_LOCATIONS[i % DELHI_LOCATIONS.length];
      const citizen = citizens[i % citizens.length];
      const category = categories[cd.categoryIdx];
      const dept = category.departmentId;

      const slaDue = new Date();
      const slaOffsets: Record<string, number> = { critical: 4, high: 24, medium: 72, low: 168 };
      slaDue.setHours(slaDue.getHours() + (slaOffsets[cd.priorityOverride] || 72));

      const createdAt = new Date(Date.now() - (i * 2 + 1) * 24 * 60 * 60 * 1000);

      const complaint = new Complaint({
        title: cd.title,
        description: cd.description,
        citizenId: citizen._id,
        citizenPhone: citizen.phone,
        categoryId: category._id,
        departmentId: dept,
        priority: cd.priorityOverride as any,
        status: statusMap[cd.statusFlow],
        locationAddress: loc.address,
        latitude: loc.lat,
        longitude: loc.lng,
        district: loc.district,
        currentSlaDueDate: slaDue,
        images: [`https://picsum.photos/seed/${i + 10}/800/600`],
        createdAt,
      });
      await complaint.save();

      // History
      await ComplaintHistory.create({
        complaintId: complaint._id,
        actionType: 'CREATED',
        newStatus: 'open',
        actorId: citizen._id,
        remarks: 'Complaint submitted by citizen',
        createdAt,
      });

      // If assigned or beyond
      if (['assigned', 'in_progress', 'resolved', 'closed', 'reopened'].includes(cd.statusFlow)) {
        const officer = officers[i % officers.length];
        complaint.assignedOfficerId = officer._id;

        await ComplaintAssignment.create({
          complaintId: complaint._id,
          assignedBy: managers[i % managers.length]._id,
          assignedTo: officer._id,
          assignedAt: new Date(createdAt.getTime() + 2 * 3600 * 1000),
          remarks: 'Assigned by department manager',
        });

        await ComplaintHistory.create({
          complaintId: complaint._id,
          actionType: 'ASSIGNED',
          previousStatus: 'open',
          newStatus: 'assigned',
          actorId: managers[i % managers.length]._id,
          remarks: `Assigned to ${officer.fullName}`,
          createdAt: new Date(createdAt.getTime() + 2 * 3600 * 1000),
        });
      }

      // If in_progress
      if (['in_progress', 'resolved', 'closed'].includes(cd.statusFlow)) {
        await ComplaintHistory.create({
          complaintId: complaint._id,
          actionType: 'STATUS_CHANGED',
          previousStatus: 'assigned',
          newStatus: 'in_progress',
          actorId: officers[i % officers.length]._id,
          remarks: 'Officer started working on complaint',
          createdAt: new Date(createdAt.getTime() + 4 * 3600 * 1000),
        });
      }

      // If resolved
      if (['resolved', 'closed'].includes(cd.statusFlow)) {
        const evidence = await Evidence.create({
          complaintId: complaint._id,
          beforeImages: [`https://picsum.photos/seed/${i + 100}/800/600`],
          afterImages: [`https://picsum.photos/seed/${i + 200}/800/600`],
          gpsLatitude: loc.lat,
          gpsLongitude: loc.lng,
          uploadedBy: officers[i % officers.length]._id,
          notes: 'Work completed. Evidence uploaded.',
          createdAt: new Date(createdAt.getTime() + 20 * 3600 * 1000),
        });

        await ComplaintHistory.create({
          complaintId: complaint._id,
          actionType: 'STATUS_CHANGED',
          previousStatus: 'in_progress',
          newStatus: 'resolved',
          actorId: officers[i % officers.length]._id,
          remarks: 'Issue resolved. Evidence uploaded.',
          createdAt: new Date(createdAt.getTime() + 20 * 3600 * 1000),
        });
      }

      // If closed
      if (cd.statusFlow === 'closed') {
        await ComplaintHistory.create({
          complaintId: complaint._id,
          actionType: 'VERIFIED_CLOSED',
          previousStatus: 'resolved',
          newStatus: 'closed',
          actorId: citizen._id,
          remarks: 'Citizen verified resolution and closed complaint',
          createdAt: new Date(createdAt.getTime() + 24 * 3600 * 1000),
        });
      }

      // Notifications
      if (citizen._id) {
        await Notification.create({
          userId: citizen._id,
          title: 'Complaint Submitted',
          message: `Your complaint "${complaint.title}" has been submitted. Ticket: ${complaint.ticketNumber}`,
          type: 'complaint_created',
          relatedComplaintId: complaint._id,
          isRead: i > 3,
        });
      }
    }
    console.log(`✅ Created ${complaintData.length} complaints with history`);

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('='.repeat(50));
    console.log('📋 TEST CREDENTIALS:');
    console.log('='.repeat(50));
    console.log('👑 Super Admin:   admin@cmgrid.gov.in     | Admin@1234');
    console.log('🏛️  CM Office:     cm@delhi.gov.in         | Admin@1234');
    console.log('📊 Manager (PWD): manager.pwd@delhi.gov.in | Admin@1234');
    console.log('👮 Officer:       officer.pwd1@delhi.gov.in | Officer@1234');
    console.log('👤 Citizen:       amit.sharma@gmail.com   | Citizen@1234');
    console.log('='.repeat(50));

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
