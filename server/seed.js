const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Worker = require('./models/Worker');
const Contractor = require('./models/Contractor');
const Job = require('./models/Job');
const Review = require('./models/Review');
const Complaint = require('./models/Complaint');
const Notification = require('./models/Notification');

const PASS = bcrypt.hashSync('password123', 10);

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Worker.deleteMany({}),
    Contractor.deleteMany({}),
    Job.deleteMany({}),
    Review.deleteMany({}),
    Complaint.deleteMany({}),
    Notification.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // ── Users ────────────────────────────────────────────────────────────────
  const [
    adminUser,
    customer1, customer2, customer3,
    contractorUser,
    wUser1, wUser2, wUser3, wUser4, wUser5, wUser6,
  ] = await User.insertMany([
    { name: 'Admin Rahim',        email: 'admin@mistri.com',       password: PASS, role: 'admin' },
    { name: 'Kabir Hossain',      email: 'kabir@gmail.com',        password: PASS, role: 'customer' },
    { name: 'Sultana Begum',      email: 'sultana@gmail.com',      password: PASS, role: 'customer' },
    { name: 'Rashed Mia',         email: 'rashed@gmail.com',       password: PASS, role: 'customer' },
    { name: 'Monir Uddin',        email: 'monir@gmail.com',        password: PASS, role: 'contractor' },
    { name: 'Jamal Electrician',  email: 'jamal@mistri.com',       password: PASS, role: 'worker' },
    { name: 'Alam Plumber',       email: 'alam@mistri.com',        password: PASS, role: 'worker' },
    { name: 'Sumon Painter',      email: 'sumon@mistri.com',       password: PASS, role: 'worker' },
    { name: 'Karim AC Technician',email: 'karim@mistri.com',       password: PASS, role: 'worker' },
    { name: 'Faruk Carpenter',    email: 'faruk@mistri.com',       password: PASS, role: 'worker' },
    { name: 'Milon Tiler',        email: 'milon@mistri.com',       password: PASS, role: 'worker' },
  ]);

  // ── Workers ──────────────────────────────────────────────────────────────
  const [w1, w2, w3, w4, w5, w6] = await Worker.insertMany([
    {
      user: wUser1._id,
      phone: '01711-223344',
      location: 'Dhaka, Mirpur',
      skills: ['Electrical Wiring', 'Panel Board', 'Fan Installation', 'Light Fitting'],
      certifications: ['BTEB Electrical Certificate'],
      experience: '6 years of residential and commercial electrical work in Dhaka.',
      bio: 'Reliable electrician available for all types of wiring and fitting jobs.',
      availability: 'available',
    },
    {
      user: wUser2._id,
      phone: '01811-445566',
      location: 'Dhaka, Uttara',
      skills: ['Plumbing', 'Pipe Fitting', 'Bathroom Fitting', 'Water Pump Installation'],
      certifications: ['Skilled Trades Certificate'],
      experience: '8 years of plumbing experience across Dhaka and Gazipur.',
      bio: 'Expert plumber. Fast and clean work guaranteed.',
      availability: 'busy',
    },
    {
      user: wUser3._id,
      phone: '01911-667788',
      location: 'Chittagong, Agrabad',
      skills: ['Wall Painting', 'Texture Paint', 'Waterproof Coating', 'Putty Work'],
      certifications: [],
      experience: '4 years of interior and exterior painting work.',
      bio: 'Professional painter with a keen eye for finish quality.',
      availability: 'available',
    },
    {
      user: wUser4._id,
      phone: '01611-889900',
      location: 'Dhaka, Gulshan',
      skills: ['AC Installation', 'AC Servicing', 'AC Repair', 'Refrigerator Repair'],
      certifications: ['AC & Refrigeration Diploma'],
      experience: '5 years servicing all major AC brands.',
      bio: 'Certified AC technician. Same-day service available.',
      availability: 'available',
    },
    {
      user: wUser5._id,
      phone: '01511-112233',
      location: 'Sylhet, Zindabazar',
      skills: ['Carpentry', 'Furniture Making', 'Door Fitting', 'Cabinet Work'],
      certifications: [],
      experience: '10 years of custom furniture and carpentry work.',
      bio: 'Skilled carpenter specialising in custom furniture.',
      availability: 'on_leave',
    },
    {
      user: wUser6._id,
      phone: '01311-334455',
      location: 'Dhaka, Dhanmondi',
      skills: ['Tile Fitting', 'Floor Tiles', 'Wall Tiles', 'Grouting'],
      certifications: ['Construction Trades Certificate'],
      experience: '7 years of tile work for residential and commercial projects.',
      bio: 'Precise tiler. All materials sourced on request.',
      availability: 'available',
    },
  ]);

  // ── Contractor (Monir owns Jamal + Alam) ─────────────────────────────────
  const contractor = await Contractor.create({
    user: contractorUser._id,
    workers: [w1._id, w2._id],
    assignedJobs: [],
  });

  // Link workers to contractor
  await Worker.updateMany({ _id: { $in: [w1._id, w2._id] } }, { contractor: contractor._id });

  // ── Jobs ──────────────────────────────────────────────────────────────────
  const jobs = await Job.insertMany([
    // completed jobs (with review)
    {
      title: 'Electrical Wiring for New Flat',
      description: 'Need full electrical wiring for a 3-bedroom flat in Mirpur. Include all sockets, switches, and breaker panel.',
      location: 'Dhaka, Mirpur',
      budget: 15000,
      duration: '5',
      status: 'completed',
      postedBy: customer1._id,
      assignedWorker: w1._id,
      workDone: true,
      paymentDone: true,
      createdAt: new Date('2025-01-10'),
    },
    {
      title: 'Bathroom Plumbing Fix',
      description: 'Leaking pipes under bathroom sink and toilet flush issue. Needs immediate repair.',
      location: 'Dhaka, Uttara',
      budget: 3500,
      duration: '1',
      status: 'completed',
      postedBy: customer2._id,
      assignedWorker: w2._id,
      workDone: true,
      paymentDone: true,
      createdAt: new Date('2025-02-05'),
    },
    {
      title: 'Living Room & Bedroom Painting',
      description: 'Repaint 2 bedrooms and living room. White and off-white. Include putty and primer.',
      location: 'Chittagong, Agrabad',
      budget: 8000,
      duration: '3',
      status: 'completed',
      postedBy: customer3._id,
      assignedWorker: w3._id,
      workDone: true,
      paymentDone: false,
      createdAt: new Date('2025-03-15'),
    },
    {
      title: 'AC Installation — 2 Units',
      description: 'Install 2 split AC units (1.5 ton each) in bedroom and drawing room. Customer will provide AC.',
      location: 'Dhaka, Gulshan',
      budget: 5000,
      duration: '1',
      status: 'completed',
      postedBy: customer1._id,
      assignedWorker: w4._id,
      workDone: true,
      paymentDone: true,
      createdAt: new Date('2025-03-20'),
    },
    {
      title: 'Kitchen Cabinet Installation',
      description: 'Build and fit custom kitchen cabinets for modular kitchen. Measurements provided.',
      location: 'Sylhet, Zindabazar',
      budget: 22000,
      duration: '7',
      status: 'completed',
      postedBy: customer2._id,
      assignedWorker: w5._id,
      workDone: true,
      paymentDone: true,
      createdAt: new Date('2025-04-01'),
    },
    // accepted (ongoing)
    {
      title: 'Floor Tile Fitting — 3 Rooms',
      description: 'Fit new ceramic floor tiles in 3 rooms. About 600 sqft total. Tiles already purchased.',
      location: 'Dhaka, Dhanmondi',
      budget: 12000,
      duration: '4',
      status: 'accepted',
      postedBy: customer3._id,
      assignedWorker: w6._id,
      workDone: false,
      paymentDone: false,
      createdAt: new Date('2025-04-20'),
    },
    {
      title: 'Electrical Fan & Light Fitting',
      description: 'Install ceiling fans and lights in a newly constructed house. 4 fans, 12 lights.',
      location: 'Dhaka, Mirpur',
      budget: 4500,
      duration: '1',
      status: 'accepted',
      postedBy: customer2._id,
      assignedWorker: w1._id,
      workDone: false,
      paymentDone: false,
      createdAt: new Date('2025-04-25'),
    },
    // open (with applicants)
    {
      title: 'Pipe Fitting for New Kitchen',
      description: 'New kitchen setup. Need water inlet and drain pipe fitting. 2-storey building.',
      location: 'Dhaka, Mohammadpur',
      budget: 5500,
      duration: '2',
      status: 'open',
      postedBy: customer1._id,
      assignedWorker: null,
      applicants: [w2._id],
      createdAt: new Date('2025-04-28'),
    },
    {
      title: 'AC Servicing — 3 Units',
      description: 'Annual servicing for 3 AC units. All are split type. Address in Gulshan.',
      location: 'Dhaka, Gulshan',
      budget: 3000,
      duration: '1',
      status: 'open',
      postedBy: customer3._id,
      assignedWorker: null,
      applicants: [w4._id],
      createdAt: new Date('2025-04-30'),
    },
    // open (no applicants yet)
    {
      title: 'Exterior Wall Painting',
      description: 'Exterior painting for 5-storey building. Weather-proof paint. Scaffold needed.',
      location: 'Chittagong, Nasirabad',
      budget: 45000,
      duration: '14',
      status: 'open',
      postedBy: customer2._id,
      assignedWorker: null,
      applicants: [],
      createdAt: new Date('2025-05-01'),
    },
    // declined
    {
      title: 'Emergency Plumbing — Burst Pipe',
      description: 'Burst main water pipe. Need urgent fix tonight.',
      location: 'Dhaka, Banani',
      budget: 2000,
      duration: '1',
      status: 'declined',
      postedBy: customer3._id,
      assignedWorker: null,
      declineReason: 'Budget too low for emergency work',
      createdAt: new Date('2025-04-15'),
    },
  ]);

  const [jobElec, jobPlumb, jobPaint, jobAC, jobCarp, jobTile, jobElec2, jobPipe, jobACServ, jobExt, jobDeclined] = jobs;

  // Update worker jobHistory for completed jobs
  await Worker.findByIdAndUpdate(w1._id, { jobHistory: [jobElec._id, jobElec2._id] });
  await Worker.findByIdAndUpdate(w2._id, { jobHistory: [jobPlumb._id] });
  await Worker.findByIdAndUpdate(w3._id, { jobHistory: [jobPaint._id] });
  await Worker.findByIdAndUpdate(w4._id, { jobHistory: [jobAC._id] });
  await Worker.findByIdAndUpdate(w5._id, { jobHistory: [jobCarp._id] });
  await Worker.findByIdAndUpdate(w6._id, { jobHistory: [jobTile._id] });

  // ── Reviews ───────────────────────────────────────────────────────────────
  const reviews = await Review.insertMany([
    { job: jobElec._id,  worker: w1._id, customer: customer1._id, rating: 5, comment: 'Excellent work! Very professional and clean.', createdAt: new Date('2025-01-20') },
    { job: jobPlumb._id, worker: w2._id, customer: customer2._id, rating: 4, comment: 'Fixed everything quickly. Would hire again.', createdAt: new Date('2025-02-10') },
    { job: jobPaint._id, worker: w3._id, customer: customer3._id, rating: 4, comment: 'Good finish, minor touch-ups needed but overall satisfied.', createdAt: new Date('2025-03-25') },
    { job: jobAC._id,    worker: w4._id, customer: customer1._id, rating: 5, comment: 'Super fast and tidy. Both ACs cooling perfectly.', createdAt: new Date('2025-03-28') },
    { job: jobCarp._id,  worker: w5._id, customer: customer2._id, rating: 5, comment: 'Beautiful cabinets! Exactly what we wanted.', createdAt: new Date('2025-04-12') },
  ]);

  // Link reviewIds to completed jobs
  await Job.findByIdAndUpdate(jobElec._id,  { reviewId: reviews[0]._id });
  await Job.findByIdAndUpdate(jobPlumb._id, { reviewId: reviews[1]._id });
  await Job.findByIdAndUpdate(jobPaint._id, { reviewId: reviews[2]._id });
  await Job.findByIdAndUpdate(jobAC._id,    { reviewId: reviews[3]._id });
  await Job.findByIdAndUpdate(jobCarp._id,  { reviewId: reviews[4]._id });

  // ── Complaint ─────────────────────────────────────────────────────────────
  const complaint = await Complaint.create({
    job: jobPaint._id,
    worker: w3._id,
    customer: customer3._id,
    description: 'Payment was marked done by the worker without my confirmation. Issue needs admin review.',
    status: 'pending',
    createdAt: new Date('2025-03-26'),
  });
  await Job.findByIdAndUpdate(jobPaint._id, { complaintId: complaint._id });

  // ── Notifications ─────────────────────────────────────────────────────────
  await Notification.insertMany([
    // hire_request to workers (from customers sending direct requests)
    {
      user_id: wUser2._id,
      worker_id: w2._id,
      job_id: jobPipe._id,
      customer_id: customer1._id,
      type: 'hire_request',
      message: `New hire request: "Pipe Fitting for New Kitchen" — Dhaka, Mohammadpur, 5500 tk, 2 days`,
      is_read: false,
      sent_date: new Date('2025-04-28'),
    },
    {
      user_id: wUser4._id,
      worker_id: w4._id,
      job_id: jobACServ._id,
      customer_id: customer3._id,
      type: 'hire_request',
      message: `New hire request: "AC Servicing — 3 Units" — Dhaka, Gulshan, 3000 tk, 1 day`,
      is_read: false,
      sent_date: new Date('2025-04-30'),
    },
    // job_application notifications sent to customers (workers applied)
    {
      user_id: customer1._id,
      worker_id: w2._id,
      job_id: jobPipe._id,
      type: 'job_application',
      message: `📝 Alam Plumber applied for your job: "Pipe Fitting for New Kitchen"`,
      is_read: false,
      sent_date: new Date('2025-04-29'),
    },
    {
      user_id: customer3._id,
      worker_id: w4._id,
      job_id: jobACServ._id,
      type: 'job_application',
      message: `📝 Karim AC Technician applied for your job: "AC Servicing — 3 Units"`,
      is_read: false,
      sent_date: new Date('2025-05-01'),
    },
    // job_accepted notifications to workers
    {
      user_id: wUser1._id,
      worker_id: w1._id,
      job_id: jobElec2._id,
      type: 'job_accepted',
      message: `✅ Your application was accepted! Hired for "Electrical Fan & Light Fitting" — Dhaka, Mirpur, 4500 tk`,
      is_read: true,
      sent_date: new Date('2025-04-26'),
    },
    {
      user_id: wUser6._id,
      worker_id: w6._id,
      job_id: jobTile._id,
      type: 'job_accepted',
      message: `✅ Your application was accepted! Hired for "Floor Tile Fitting — 3 Rooms" — Dhaka, Dhanmondi, 12000 tk`,
      is_read: true,
      sent_date: new Date('2025-04-21'),
    },
    // job_declined notification
    {
      user_id: wUser2._id,
      worker_id: w2._id,
      job_id: jobDeclined._id,
      type: 'job_declined',
      message: `❌ Job "Emergency Plumbing — Burst Pipe" was declined. Reason: Budget too low for emergency work`,
      is_read: true,
      sent_date: new Date('2025-04-16'),
    },
    // general notification
    {
      user_id: customer3._id,
      type: 'general',
      message: `ℹ️ Your complaint regarding "Living Room & Bedroom Painting" has been received and is under review.`,
      is_read: false,
      sent_date: new Date('2025-03-27'),
    },
  ]);

  console.log('\n✅ Seed complete! Login credentials:\n');
  console.log('Role         | Email                      | Password');
  console.log('-------------|----------------------------|-------------');
  console.log('Admin        | admin@mistri.com           | password123');
  console.log('Customer 1   | kabir@gmail.com            | password123');
  console.log('Customer 2   | sultana@gmail.com          | password123');
  console.log('Customer 3   | rashed@gmail.com           | password123');
  console.log('Contractor   | monir@gmail.com            | password123');
  console.log('Worker       | jamal@mistri.com           | password123  (Electrician)');
  console.log('Worker       | alam@mistri.com            | password123  (Plumber)');
  console.log('Worker       | sumon@mistri.com           | password123  (Painter)');
  console.log('Worker       | karim@mistri.com           | password123  (AC Technician)');
  console.log('Worker       | faruk@mistri.com           | password123  (Carpenter)');
  console.log('Worker       | milon@mistri.com           | password123  (Tiler)');

  await mongoose.disconnect();
}

seed().catch(err => { console.error('❌ Seed failed:', err); process.exit(1); });
