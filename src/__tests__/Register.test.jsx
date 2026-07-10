import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Register } from '../pages/Register';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

jest.mock('@/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('Register Component with Toast Notifications', () => {
  const mockRegister = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    useAuth.mockReturnValue({ register: mockRegister });
  });

  const renderComponent = () =>
    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    );

  it('triggers an error toast if passwords do not match', async () => {
    renderComponent();

    // Fill out mandatory fields to avoid HTML5 form blocking
    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText('name@example.com'), { target: { value: 'jane@example.com' } });
    
    // Fallback to container id if label association drops in testing DOM
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Pass123' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Different123' } });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Passwords do not match.');
    });
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('triggers a success toast upon successful integration', async () => {
    renderComponent();

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByPlaceholderText('name@example.com'), { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: 'SecurePass' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'SecurePass' } });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Account created successfully! Welcome aboard.');
      expect(mockNavigate).toHaveBeenCalledWith('/');
    }, { timeout: 2000 });
  });
});