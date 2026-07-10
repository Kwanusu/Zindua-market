import { createContext, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCart } from '../store/cartSlice';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart.items);

  const setCartItems = (items) => {
    dispatch(setCart(items));
  };

  const value = useMemo(() => ({ cart, setCart: setCartItems }), [cart, dispatch]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};