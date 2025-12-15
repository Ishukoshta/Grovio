import express from 'express'
import { isSellerAuth, sellerLogin, sellerLogout } from '../controllers/sellerContorller.js'
import authSeller from '../middleware/authSeller.js'


const SellerRouter = express.Router()

SellerRouter.post('/login',sellerLogin)
SellerRouter.get('/is-auth',authSeller,isSellerAuth)
SellerRouter.get('/logout',sellerLogout)


export default SellerRouter;