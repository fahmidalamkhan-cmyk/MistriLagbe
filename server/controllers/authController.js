const User = require('../models/User');
const Worker = require('../models/Worker');
const Contractor = require('../models/Contractor');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register new user
const register = async (req, res) => {
   try {
       const { name, email, password, role } = req.body

       // Check if all required fields are provided
       if (!name || !email || !password || !role) {
           return res.status(400).json({ message: 'Please provide all required fields: name, email, password, role' })
       }

       // Check if user already exists
       const existingUser = await User.findOne({ email })
       if (existingUser) {
           return res.status(400).json({ message: 'Email already exists. Please use a different email!' })
       }

       // Encrypt password
       const hashedPassword = await bcrypt.hash(password, 10)

       // Create new user
       const user = new User({
           name,
           email,
           password: hashedPassword,
           role
       })

       // Save to MongoDB
       await user.save()

       if (role === 'worker') {
           const worker = new Worker({ user: user._id })
           await worker.save()
       }

       if (role === 'contractor') {
           const contractor = new Contractor({ user: user._id })
           await contractor.save()
       }

       res.status(201).json({ message: 'User registered successfully!', user })
   } catch (err) {
       res.status(500).json({ message: err.message })
   }
}

// Login user
const login = async (req, res) => {
   try {
       // Find user by email
       const user = await User.findOne({ email: req.body.email })
       if (!user) {
           return res.status(404).json({ message: 'User not found!' })
       }

       // Check password
       const match = await bcrypt.compare(req.body.password, user.password)
       if (!match) {
           return res.status(400).json({ message: 'Wrong password!' })
       }

       // Create token
       const token = jwt.sign(
           { userId: user._id },
           process.env.JWT_SECRET || 'secret'
       )

       let workerId = null
       if (user.role === 'worker') {
           let worker = await Worker.findOne({ user: user._id })
           if (!worker) { worker = new Worker({ user: user._id }); await worker.save() }
           workerId = worker._id
       }

       let contractorId = null
       if (user.role === 'contractor') {
           let contractor = await Contractor.findOne({ user: user._id })
           if (!contractor) { contractor = new Contractor({ user: user._id }); await contractor.save() }
           contractorId = contractor._id
       }

       res.status(200).json({ token, user, userId: user._id, workerId, contractorId })
   } catch (err) {
       res.status(500).json({ message: err.message })
   }
}

module.exports = { register, login }
