import { addAddress, getAddress } from "../controllers/addressController.js";
import authUser from "../middleware/authUser.js";
import express from 'express'

const addressRouter = express.Router();

addressRouter.post('/add',authUser,addAddress)
addressRouter.get('/get',authUser,getAddress)

export default addressRouter;