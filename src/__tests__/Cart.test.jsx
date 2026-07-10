import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'; // Provides matchers like toBeInTheDocument
import { CartContext } from '@/context/CartContext';
import { useNavigate } from 'react-router-dom';
import Cart from '@/components/Cart';

// Mock react-router-dom's useNavigate hook using Jest
jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn(),
}));

describe('Cart Component', () => {
  let mockSetCart;
  let mockNavigate;
  let mockOnCheckout;

  beforeEach(() => {
    mockSetCart = jest.fn();
    mockNavigate = jest.fn();
    mockOnCheckout = jest.fn();

    // Reset the useNavigate mock return value before every test execution
    useNavigate.mockReturnValue(mockNavigate);
  });

  // Helper utility to clean up setup boilerplate
  const renderCart = (cartItems, props = {}) => {
    return render(
      <CartContext.Provider value={{ cart: cartItems, setCart: mockSetCart }}>
        <Cart onCheckout={mockOnCheckout} {...props} />
      </CartContext.Provider>
    );
  };

  it('renders empty cart message when cart is empty', () => {
    renderCart([]);

    expect(screen.getByText('Your cart is currently empty.')).toBeInTheDocument();
    expect(screen.queryByText('Total Price:')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /checkout/i })).not.toBeInTheDocument();
  });

  it('renders cart items correctly with computed totals', () => {
    const mockCart = [
      { id: 1, name: 'Item A', price: 10.0, quantity: 2 },
      { id: '2', name: 'Item B', price: 15.5, quantity: 1 },
    ];

    renderCart(mockCart);

    // Verify correct item information displays
    expect(screen.getByText('Item A')).toBeInTheDocument();
    expect(screen.getByText('$10.00 x 2')).toBeInTheDocument();
    expect(screen.getByText('Item B')).toBeInTheDocument();
    expect(screen.getByText('$15.50 x 1')).toBeInTheDocument();

    // Verify calculated total: (10 * 2) + (15.5 * 1) = 35.50
    expect(screen.getByText('Total Price:')).toBeInTheDocument();
    expect(screen.getByText('$35.50')).toBeInTheDocument();
  });

  it('defaults quantity to 1 if quantity property is missing', () => {
    const mockCart = [{ id: 1, name: 'Item A', price: 12.0 }]; // No explicit quantity key

    renderCart(mockCart);

    expect(screen.getByText('$12.00 x 1')).toBeInTheDocument();
    expect(screen.getByText('$12.00')).toBeInTheDocument();
  });

  it('calls setCart with filtered items when remove button is clicked', () => {
    const mockCart = [
      { id: 1, name: 'Item A', price: 10.0 },
      { id: 2, name: 'Item B', price: 20.0 },
    ];

    renderCart(mockCart);

    // Find all accessibility labels for removing items and click the first one
    const removeButtons = screen.getAllByRole('button', { name: /remove item/i });
    fireEvent.click(removeButtons[0]);

    // Checks that item 1 was safely omitted from state dispatch
    expect(mockSetCart).toHaveBeenCalledTimes(1);
    expect(mockSetCart).toHaveBeenCalledWith([{ id: 2, name: 'Item B', price: 20.0 }]);
  });

  it('clears all items when "Clear All" button is clicked', () => {
    const mockCart = [{ id: 1, name: 'Item A', price: 10.0 }];
    renderCart(mockCart);

    const clearButton = screen.getByRole('button', { name: /clear all/i });
    fireEvent.click(clearButton);

    expect(mockSetCart).toHaveBeenCalledTimes(1);
    expect(mockSetCart).toHaveBeenCalledWith([]);
  });

  it('triggers onCheckout prop and navigates to checkout route on click', () => {
    const mockCart = [{ id: 1, name: 'Item A', price: 10.0 }];
    renderCart(mockCart);

    const checkoutButton = screen.getByRole('button', { name: /checkout/i });
    fireEvent.click(checkoutButton);

    // Assert that both the optional callback and navigation fired
    expect(mockOnCheckout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/checkout');
  });

  it('navigates to checkout safely if onCheckout prop is missing', () => {
    const mockCart = [{ id: 1, name: 'Item A', price: 10.0 }];
    
    // Render without the onCheckout prop to ensure standard fallback behavior
    render(
      <CartContext.Provider value={{ cart: mockCart, setCart: mockSetCart }}>
        <Cart />
      </CartContext.Provider>
    );

    const checkoutButton = screen.getByRole('button', { name: /checkout/i });
    fireEvent.click(checkoutButton);

    expect(mockNavigate).toHaveBeenCalledWith('/checkout');
  });
});