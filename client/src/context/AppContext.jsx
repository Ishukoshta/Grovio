import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from 'axios'

axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;


export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {

    const currency = import.meta.env.VITE_CURRENCY;

    const navigate = useNavigate();
    const [user, setUser] = useState(null)
    const [isSeller, setIssller] = useState(false)
    const [showUserlogin, setUserLogin] = useState(false)
    const [products, setProducts] = useState([])
    const [cartItems, setCartItems] = useState({})
    const [seacrhQuery, setSeacrhQuery] = useState({})


    // fetch user status
    const fetchUser = async () => {
        try {
            const { data } = await axios.get('/api/user/is-auth')
            if (data.success) {
                setUser(data.user)
                setCartItems(data.user.cartItems)
            }
        } catch (error) {
            setUser(null)
        }
    }






    // fetch Seller Status
    const fetchSeller = async () => {
        try {
            const { data } = await axios.get('/api/seller/is-auth');
            if (data.success) {
                setIssller(true)
            } else {
                setIssller(false)
            }
        } catch (error) {
            setIssller(false)
        }
    }


    //  fetch all products
    const fetechProducts = async () => {
        try {
            const { data } = await axios.get('/api/product/list')
            if (data.success) {
                setProducts(data.products)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }



    //  Add product to cart
    const addToCart = async (itemId) => {
        let cartData = structuredClone(cartItems)

        if (cartData[itemId]) {
            cartData[itemId] += 1;
        } else {
            cartData[itemId] = 1
        }
        setCartItems(cartData);
        toast.success("Added to cart")
    }



    //  update cart item quantity
    const updateCartItem = async (itemId, quantity) => {
        let cartData = structuredClone(cartItems)
        cartData[itemId] = quantity;
        setCartItems(cartData)
        toast.success("Cart updated")
    }


    // remove product from cart
    const removeFromCart = async (itemId) => {
        let cartData = structuredClone(cartItems)
        if (cartData[itemId]) {
            cartData[itemId] -= 1;
            if (cartData[itemId] === 0) {
                delete cartData[itemId];
            }
            toast.success("Removed from cart")
            setCartItems(cartData)
        }
    }

    // get Cart count 
    const getCartCount = () => {
        let totalCount = 0;
        for (const item in cartItems) {
            totalCount += cartItems[item];
        }
        return totalCount
    }


    // get Cart TotalAmount
    const getCartAmount = () => {
        let totalamount = 0
        for (const item in cartItems) {
            let itemInfo = products.find((product) => product._id === item);
            if (cartItems[item]) {
                totalamount += itemInfo.offerPrice * cartItems[item]
            }
        }
        return Math.floor(totalamount * 100) / 100;
    }

    useEffect(() => {
        fetchUser()
        fetchSeller()
        fetechProducts()
    }, [])

    //  update Database Cart Items
    useEffect(() => {
        const updateCart = async () => {
            try {
                const { data } = await axios.post('/api/cart/update', { cartItems })
                if(!data.success){
                    toast.error(data.message)
                }
            } catch (error) {
                toast.error(error.message)
            }
        }
        if(user){
            updateCart();
        }
    }, [cartItems])







    const value = {
        fetechProducts,
        navigate,
        user, setUser,
        isSeller, setIssller,
        showUserlogin, setUserLogin,
        products, currency, addToCart, updateCartItem, removeFromCart, cartItems,setCartItems,
        seacrhQuery, setSeacrhQuery, getCartCount, getCartAmount, axios
    }
    return <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>
}

export const useAppContext = () => {
    return useContext(AppContext)
}