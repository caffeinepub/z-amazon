import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ProductInput {
    categoryId: bigint;
    name: string;
    description: string;
    productId?: bigint;
    imageUrl: string;
    isFeatured: boolean;
    price: bigint;
}
export type Time = bigint;
export interface Cart {
    lastUpdated: Time;
    items: Array<CartItem>;
}
export interface CartItem {
    productId: bigint;
    quantity: bigint;
}
export interface CartInput {
    lastUpdated: Time;
    items: Array<CartItem>;
}
export interface Order {
    shippingPhone: string;
    userId: Principal;
    orderId: bigint;
    totalAmount: bigint;
    shippingName: string;
    timestamp: Time;
    shippingAddress: string;
    items: Array<CartItem>;
}
export interface Product {
    categoryId: bigint;
    name: string;
    description: string;
    productId: bigint;
    imageUrl: string;
    isFeatured: boolean;
    price: bigint;
}
export interface Category {
    categoryId: bigint;
    name: string;
    description: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(input: ProductInput): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearCart(): Promise<void>;
    createCategory(name: string, description: string): Promise<bigint>;
    deleteProduct(productId: bigint): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Cart | null>;
    getCartItem(productId: bigint): Promise<Product | null>;
    getCategories(): Promise<Array<Category>>;
    getCategory(categoryId: bigint): Promise<Category | null>;
    getFeaturedProducts(): Promise<Array<Product>>;
    getOrder(orderId: bigint): Promise<Order | null>;
    getProduct(productId: bigint): Promise<Product | null>;
    getProducts(): Promise<Array<Product>>;
    getProductsByCategory(categoryId: bigint): Promise<Array<Product>>;
    getUserOrders(): Promise<Array<Order>>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(cart: Cart, shippingName: string, shippingAddress: string, shippingPhone: string): Promise<bigint>;
    updateCart(cartInput: CartInput): Promise<void>;
}
