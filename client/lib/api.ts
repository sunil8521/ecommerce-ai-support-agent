const BASE_URL = typeof window === 'undefined' ? (process.env.NEXT_PUBLIC_API_URL as string) : '';

export interface Product {
  id: string;
  name: string;
  slug: string;
  oldPrice: number | null;
  newPrice: number;
  quantity: number;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  orders?: any[];
}

export interface Ticket {
  id: string;
  threadId: string;
  reason: string;
  status: 'OPEN' | 'ASSIGNED' | 'WAITING_FOR_CUSTOMER' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  message?: string;
}

export interface MeResponse {
  success: boolean;
  user: User;
}

export interface ProductsResponse {
  success: boolean;
  count: number;
  products: Product[];
}

export interface ProductResponse {
  success: boolean;
  product: Product;
}

// ─── Products API ───────────────────────────────────────────────────

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${BASE_URL}/api/products`, {
    next: { revalidate: 0 } // No cache for dynamic updates, or use standard next cache settings
  });

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const data: ProductsResponse = await res.json();
  return data.products;
}

export async function getProductBySlug(slug: string): Promise<Product> {
  const res = await fetch(`${BASE_URL}/api/products/${slug}`, {
    next: { revalidate: 0 }
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch product with slug: ${slug}`);
  }

  const data: ProductResponse = await res.json();
  return data.product;
}

// ─── Auth API (Client-Side only) ────────────────────────────────────

export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${BASE_URL}/api/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Invalid credentials");
  }

  return data;
}

export async function logout(): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/api/logout`, {
    method: "POST",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to logout");
  }

  return data;
}

export async function getMe(): Promise<User> {
  const res = await fetch(`${BASE_URL}/api/me`);

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Unauthorized");
  }

  return data.user;
}

// ─── AI & Documents API ─────────────────────────────────────────────

export async function getDocuments(): Promise<any[]> {
  try {
    const res = await fetch(`${BASE_URL}/llm/documents`, { cache: 'no-store' });
    if (!res.ok) throw new Error("Failed to fetch documents");
    const data = await res.json();
    return data.documents || [];
  } catch (error) {
    console.error("Failed to fetch documents", error);
    return [];
  }
}

export async function uploadDocuments(files: FileList | File[]): Promise<{ success: boolean; message: string }> {
  const formData = new FormData();
  Array.from(files).forEach(file => {
    formData.append('files', file);
  });

  const res = await fetch(`${BASE_URL}/llm/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to upload documents");
  return data;
}

export async function deleteDocument(id: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/llm/documents/${id}`, {
    method: "DELETE",
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to delete document");
  return data;
}

// ─── Tickets API ───────────────────────────────────────────────────

export async function getMyTickets(): Promise<Ticket[]> {
  const res = await fetch(`${BASE_URL}/api/tickets/me`, {
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch tickets");
  }

  return data.tickets || [];
}
