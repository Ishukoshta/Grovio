import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext';
import ProductCart from '../components/ProductCart';

const AllProducts = () => {

    const { products, seacrhQuery } = useAppContext();
    const [filter, setFilter] = useState([]);

    useEffect(() => {
        if (seacrhQuery.length > 0) {
            setFilter(products.filter(
                product => product.name.toLowerCase().includes(seacrhQuery.toLowerCase())
            ))
        }else{
            setFilter(products)
        }
    }, [products, seacrhQuery])


    return (
        <div className='mt-16 flex flex-col'>
            <div className='flex flex-col items-end w-max'>
                <p className='text-2xl font-medium uppercase'>All products</p>
                <div className='w-16 h-0.5 bg-primary rounded-full'></div>


                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6'>
                    {
                        filter.filter((product)=> product.inStock).map((product,index)=>(
                            <ProductCart key={index} product={product}/>
                        ))
                    }
                </div>


            </div>
        </div>
    )
}

export default AllProducts