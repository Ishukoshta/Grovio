import cookieParser from 'cookie-parser';
import express from 'express'
import cors from 'cors'
import connectDb from './config/Db.js';
import 'dotenv/config'
import userRouter from './routes/userRoutes.js';
import SellerRouter from './routes/sellerRoutes.js';
import connectCloudinary from './config/Cloudinary.js';
import productRouter from './routes/productRoutes.js';
import cartRouter from './routes/cartRoutes.js';
import addressRouter from './routes/addressRoutes.js';
import orderRouter from './routes/orderRoutes.js';
import { stripeWebhooks } from './controllers/orderController.js';



const app = express();
const port = process.env.PORT || 4000;


await connectDb()
await connectCloudinary()

// Allow multiple origins
const allowedOrigins = ['http://localhost:5173','https://grovio-backend.vercel.app']

app.post('/stripe', express.raw({type: 'application/json'}), stripeWebhooks)


// Middleware configuration
app.use(express.json())
app.use(cookieParser())
app.use(cors({origin: allowedOrigins, credentials:true}));




app.get('/', (req,res)=>{
    res.send("API")
})

app.use('/api/user',userRouter)
app.use('/api/seller',SellerRouter)
app.use('/api/product',productRouter)
app.use('/api/cart',cartRouter)
app.use('/api/address',addressRouter)
app.use('/api/order',orderRouter)

app.listen(port,()=>{
    console.log(`Server is running on ${port}`);
})