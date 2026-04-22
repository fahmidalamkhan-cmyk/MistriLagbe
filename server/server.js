
const express=require('express');
const mongoose=require('mongoose');
const dotenv =require('dotenv');
const cors=require('cors');

dotenv.config();
const app=express();
app.use(cors());
app.use(express.json());
const connectDB = require('./config/db');
connectDB();
app.get('/',(req,res)=> {res.send('MistriLagbe Backend is Running!')});
const port=process.env.PORT ||5000;
app.listen(port,()=>{console.log(`✅ Server running on port ${port}`);
});

