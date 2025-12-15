import Order from "../models/Order.js"
import Product from "../models/Product.js"
import User from "../models/User.js"
import Stripe from 'stripe'





//  Place Order COD : /api/order/cod
export const placeOrderCod = async (req, res) => {
    try {
        const userId = req.userId
        const { items, address } = req.body
        if (!address || items.length === 0) {
            return res.json({ success: false, message: "Invalid data" })
        }

        let amount = 0;
        for (const item of items) {
            const product = await Product.findById(item.product);
            if (!product) {
                throw new Error(`Product not found: ${item.product}`);
            }
            amount += product.offerPrice * item.quantity;
        }
        // Add tax for delivery
        amount += Math.floor(amount * 0.02)

        await Order.create({
            userId,
            items,
            amount,
            address,
            paymentType: "COD"
        })



        return res.json({ success: true, message: "Order Placed Successfully" })
    } catch (error) {
        console.log(error.message);
        return res.json({ success: false, message: error.message })
    }
}

//  Place Order Stripe : /api/order/stripe
export const placeOrderStripe = async (req, res) => {
    try {
        const userId = req.userId
        const { items, address } = req.body
        const { origin } = req.headers
        if (!address || items.length === 0) {
            return res.json({ success: false, message: "Invalid data" })
        }


        let amount = 0;
        let productData = [];
        for (const item of items) {
            const product = await Product.findById(item.product);
            if (!product) {
                throw new Error(`Product not found: ${item.product}`);
            }
            // Push data for frontend / Stripe usage
            productData.push({
                name: product.name,
                price: product.offerPrice, // Keep in rupees for DB or display
                quantity: item.quantity,
            });
            // Calculate total amount in smallest currency unit for Stripe
            amount += product.offerPrice * item.quantity;
        }
        // Add tax for delivery
        amount += Math.floor(amount * 0.02)

        const order = await Order.create({
            userId,
            items,
            amount,
            address,
            paymentType: "Online"
        })

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

        // create line items 
        const line_items = productData.map((item) => {
            return {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: item.name,
                    },
                    unit_amount: Math.floor(item.price + item.price * 0.02) * 100
                },
                quantity: item.quantity,
            }
        })


        //  create session
        const session = await stripe.checkout.sessions.create({
            line_items,
            mode: 'payment',
            success_url: `${origin}/loader?next=my-orders`,
            cancel_url: `${origin}/cart`,
            metadata: {
                orderId: order._id.toString(),
                userId,
            }
        })


        return res.json({ success: true, url: session.url })
    } catch (error) {
        console.log(error.message);
        return res.json({ success: false, message: error.message })
    }
}






//  stripe webhooks to verify Payment action : /stripe
export const stripeWebhooks = async (req, res) => {
    // stripe gateway
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const signature = req.headers["stripe-signature"];
    let event;
    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        res.status(400).send(`Webhook Error: ${error.message}`)
    }

    // handle event
    switch (event.type) {
        case "payment_intent.succeeded": {
            const paymentIntent = event.data.object;
            const paymentIntentId = paymentIntent.id;

            // Getting Session Metadata
            const session = await stripe.checkout.sessions.list({
                payment_intent: paymentIntentId,
            });
            const { orderId, userId } = session.data[0].metadata;
            // mark Payment as Paid
            await Order.findByIdAndUpdate(orderId, { isPaid: true });
            // Clear user cart
            await User.findByIdAndUpdate(userId, { cartItems: {} });
            break;
        }

        case "payment_intent.payment_failed": {
            const paymentIntent = event.data.object;
            const paymentIntentId = paymentIntent.id;

            // Getting Session Metadata
            const session = await stripe.checkout.sessions.list({
                payment_intent: paymentIntentId,
            });
            const { orderId } = session.data[0].metadata;
            await Order.findByIdAndDelete(orderId)
            break;
        }
        default:
            console.error(`Unhandled event type ${event.type}`)
            break;
    }
    res.json({received:true})
}







// Get Orders by user ID : /api/order/user
export const getUserOrders = async (req, res) => {
    try {
        const userId = req.userId
        const orders = await Order.find({
            userId,
            $or: [{ paymentType: "COD" }, { isPaid: true }]
        }).populate("items.product address").sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error.message);
        return res.json({ success: false, message: error.message })
    }
}

// get all orders ( for seller / admin ) : /api/order/seller
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            $or: [{ paymentType: "COD" }, { isPaid: true }]
        }).populate("items.product address").sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error.message);
        return res.json({ success: false, message: error.message })
    }
}