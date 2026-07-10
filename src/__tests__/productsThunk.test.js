import { fetchProducts } from '../store/productsSlice';

describe('fetchProducts thunk', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('dispatches fulfilled with product data when the request succeeds', async () => {
    const mockProducts = [{ id: 1, name: 'Test Product' }];

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => mockProducts,
    });

    const dispatch = jest.fn();
    const thunk = fetchProducts();

    const result = await thunk(dispatch, () => ({}), undefined);

    expect(result.type).toBe('products/fetchProducts/fulfilled');
    expect(result.payload).toEqual(mockProducts);
    expect(global.fetch).toHaveBeenCalledWith('/products/products.json');
  });
});
