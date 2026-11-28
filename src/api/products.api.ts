import { apiClient } from './axios';
import { ApiResponse, Product, ProductsResponse, CreateProductDto, UpdateProductDto } from '@/types/api';
import { isMockEnabled } from '@/utils/mockState';
import { mockProducts } from './mockData';

let localMockProducts = [...mockProducts.products];

export async function getProducts(params?: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<ProductsResponse> {
  if (isMockEnabled()) {
    let list = [...localMockProducts];
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q));
    }
    if (params?.category && params.category !== 'ALL') {
      list = list.filter((p) => p.category === params.category);
    }
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const startIndex = (page - 1) * limit;
    const paged = list.slice(startIndex, startIndex + limit);

    return Promise.resolve({
      products: paged,
      pagination: {
        total: list.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(list.length / limit)),
      },
    });
  }

  const response = await apiClient.get<ApiResponse<ProductsResponse>>('/products', {
    params,
  });
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal mengambil data produk');
  }
  return response.data.data;
}

export async function getProductById(id: string): Promise<Product> {
  if (isMockEnabled()) {
    const item = localMockProducts.find((p) => p.id === id);
    if (!item) throw new Error('Produk tidak ditemukan');
    return Promise.resolve(item);
  }

  const response = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal mengambil detail produk');
  }
  return response.data.data;
}

export async function createProduct(payload: CreateProductDto): Promise<Product> {
  if (isMockEnabled()) {
    const newProd: Product = {
      id: `cm3prod_${Date.now()}`,
      code: payload.code,
      name: payload.name,
      category: payload.category,
      price: payload.price,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _count: { dailyRecords: 0 },
    };
    localMockProducts.unshift(newProd);
    return Promise.resolve(newProd);
  }

  const response = await apiClient.post<ApiResponse<Product>>('/products', payload);
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal menambahkan produk');
  }
  return response.data.data;
}

export async function updateProduct(id: string, payload: UpdateProductDto): Promise<Product> {
  if (isMockEnabled()) {
    const index = localMockProducts.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Produk tidak ditemukan');
    localMockProducts[index] = {
      ...localMockProducts[index],
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    return Promise.resolve(localMockProducts[index]);
  }

  const response = await apiClient.put<ApiResponse<Product>>(`/products/${id}`, payload);
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memperbarui produk');
  }
  return response.data.data;
}

export async function deleteProduct(id: string): Promise<void> {
  if (isMockEnabled()) {
    localMockProducts = localMockProducts.filter((p) => p.id !== id);
    return Promise.resolve();
  }

  await apiClient.delete<ApiResponse<void>>(`/products/${id}`);
}
