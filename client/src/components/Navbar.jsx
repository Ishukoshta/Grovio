import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Navbar = () => {
    const [open, setOpen] = useState(false)
    const {axios, getCartCount, user, setUser, setUserLogin, navigate, seacrhQuery, setSeacrhQuery } = useAppContext()

    const logout = async () => {
        try {
            const {data} = await axios.get('/api/user/logout')
            if(data.success)
            {
                toast.success(data.message)
                setUser(null)
                navigate('/')
            }else{
                toast.error(error.message)
            }
        } catch (error) {
            
        }
    }

    useEffect(() => {
        if (seacrhQuery.length > 0) {
            navigate('/products')
        }
    }, [seacrhQuery])

    return (
        <nav className="flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 border-b border-gray-300 bg-white transition-all sticky top-0 z-50">

            {/* Logo */}
            <NavLink className="flex items-center" to="/" onClick={() => setOpen(false)}>
                <img className="h-9" src={assets.navlogo} alt="logo" />
                <span className="text-3xl font-semibold mt-2">rovio</span>
            </NavLink>

            {/* Desktop Menu */}
            <div className="hidden sm:flex items-center gap-8">

                {/* Active Link Styling */}
                <NavLink
                    to="/"
                    className={({ isActive }) =>
                        isActive
                            ? "text-primary font-semibold"
                            : "text-gray-700 hover:text-primary"
                    }
                >
                    Home
                </NavLink>

                <NavLink
                    to="/products"
                    className={({ isActive }) =>
                        isActive
                            ? "text-primary font-semibold"
                            : "text-gray-700 hover:text-primary"
                    }
                >
                    All Products
                </NavLink>

                <NavLink
                    to="/contact"
                    className={({ isActive }) =>
                        isActive
                            ? "text-primary font-semibold"
                            : "text-gray-700 hover:text-primary"
                    }
                >
                    Contact
                </NavLink>

                {/* Search Box */}
                <div className="hidden lg:flex items-center text-sm gap-2 border border-gray-300 px-3 rounded-full">
                    <input onChange={(e) => setSeacrhQuery(e.target.value)} className="py-1.5 w-full bg-transparent outline-none placeholder-gray-500" type="text" placeholder="Search products" />
                    <img src={assets.search_icon} alt="search" className="w-4 h-4" />
                </div>

                {/* Cart */}
                <div onClick={() => navigate('/cart')} className="relative cursor-pointer">
                    <img src={assets.nav_cart_icon} alt="cart" className="w-6 opacity-80" />
                    <button className="absolute -top-2 -right-3 text-xs text-white bg-primary w-[18px] h-[18px] rounded-full">{getCartCount()}</button>
                </div>

                {/* Login / Profile  If user is NOT logged in → show Login button*/}
                {!user ? (
                    <button
                        onClick={() => setUserLogin(true)}
                        className="cursor-pointer px-8 py-2 bg-primary hover:bg-secondary transition text-white rounded-full">
                        Login
                    </button>
                ) : (
                    // If user IS logged in → show profile icon + dropdown menu
                    <div className="relative group">
                        <img src={assets.profile_icon} className="w-10" alt="profile" />
                        <ul className="hidden group-hover:block absolute top-10 right-0 bg-white shadow border border-gray-200 py-2.5 w-30 rounded-md text-sm z-40">
                            <li onClick={() => navigate('/my-orders')} className="p-1.5 pl-3 hover:bg-primary/10 cursor-pointer">My Orders</li>
                            <li onClick={logout} className="p-1.5 pl-3 hover:bg-primary/10 cursor-pointer">Logout</li>
                        </ul>
                    </div>
                )}
            </div>

            <div className='flex items-center gap-6 sm:hidden'>
                <div onClick={() => navigate('/cart')} className="relative cursor-pointer">
                    <img src={assets.nav_cart_icon} alt="cart" className="w-6 opacity-80" />
                    <button className="absolute -top-2 -right-3 text-xs text-white bg-primary w-[18px] h-[18px] rounded-full">{getCartCount()}</button>
                </div>

                {/* Mobile Menu Button */}
                <button onClick={() => setOpen(!open)} aria-label="Menu" className="">
                    <img src={assets.menu_icon} alt="menu" />
                </button>
            </div>


            {/* Mobile Menu */}
            {open && (
                <div className="flex absolute top-[60px] left-0 w-full bg-white shadow-md py-4 flex-col items-start gap-2 px-5 text-sm md:hidden">

                    <NavLink
                        to="/"
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                            isActive ? "text-primary font-semibold" : "text-gray-700"
                        }
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/products"
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                            isActive ? "text-primary font-semibold" : "text-gray-700"
                        }
                    >
                        All Products
                    </NavLink>

                    {user && (
                        <NavLink
                            to="/my-orders"
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                                isActive ? "text-primary font-semibold" : "text-gray-700"
                            }
                        >
                            My Orders
                        </NavLink>
                    )}

                    <NavLink
                        to="/contact"
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                            isActive ? "text-primary font-semibold" : "text-gray-700"
                        }
                    >
                        Contact
                    </NavLink>

                    {/* Mobile Login / Logout */}
                    {!user ? (
                        <button
                            onClick={() => {
                                setOpen(false)
                                setUserLogin(true)
                            }}
                            className="cursor-pointer px-6 py-2 mt-2 bg-primary text-white rounded-full text-sm"
                        >
                            Login
                        </button>
                    ) : (
                        <button
                            onClick={logout}
                            className="cursor-pointer px-6 py-2 mt-2 bg-primary text-white rounded-full text-sm"
                        >
                            Logout
                        </button>
                    )}
                </div>
            )}
        </nav>
    )
}

export default Navbar
