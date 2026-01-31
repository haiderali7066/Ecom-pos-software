"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { AuthProvider } from "@/lib/contexts/AuthContext";
import { CartProvider, useCart } from "@/lib/contexts/CartContext";
import { Button } from "@/components/ui/button";

interface Product {
  _id: string;
  name: string;
  basePrice: number;
  discount: number;
  discountType: "percentage" | "fixed";
  weight: string;
  weightUnit: string;
  stock: number;
  category: string;
  image: string;
  description?: string;
  isFlashSale: boolean;
  isHot: boolean;
  isFeatured: boolean;
}

function AllProductsContent() {
  const { addItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculatePrice = (product: Product) => {
    let price = product.basePrice;
    if (product.discount) {
      price =
        product.discountType === "percentage"
          ? price - (price * product.discount) / 100
          : price - product.discount;
    }
    return Math.max(0, price);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Loading products...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">No products available</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">All Products</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => {
            const finalPrice = calculatePrice(product);
            return (
              <div
                key={product._id}
                className="border rounded-lg overflow-hidden bg-white shadow-sm"
              >
                <Link href={`/products/${product._id}`}>
                  <div className="relative h-64 w-full">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                </Link>

                <div className="p-4 flex flex-col justify-between h-full">
                  <div className="mb-2">
                    <h2 className="text-lg font-bold text-gray-900">
                      {product.name}
                    </h2>
                    <p className="text-gray-600 text-sm">{product.category}</p>
                  </div>

                  <div className="mb-2">
                    <span className="text-green-700 font-bold text-lg">
                      Rs. {finalPrice.toFixed(0)}
                    </span>
                    {product.discount > 0 && (
                      <span className="line-through text-gray-400 text-sm ml-2">
                        Rs. {product.basePrice.toFixed(0)}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2 flex-wrap mb-2">
                    {product.isFlashSale && (
                      <span className="text-orange-800 bg-orange-100 px-2 py-1 rounded text-xs font-medium">
                        Flash Sale
                      </span>
                    )}
                    {product.isHot && (
                      <span className="text-red-800 bg-red-100 px-2 py-1 rounded text-xs font-medium">
                        Hot
                      </span>
                    )}
                    {product.isFeatured && (
                      <span className="text-blue-800 bg-blue-100 px-2 py-1 rounded text-xs font-medium">
                        Featured
                      </span>
                    )}
                  </div>

                  <Button
                    onClick={() =>
                      addItem({
                        id: product._id,
                        name: product.name,
                        price: finalPrice,
                        quantity: 1,
                        weight: product.weight,
                        image: product.image,
                      })
                    }
                    className="w-full bg-green-700 hover:bg-green-800 text-white mt-auto"
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function AllProductsPage() {
  return (
    <AuthProvider>
      <CartProvider>
        <AllProductsContent />
      </CartProvider>
    </AuthProvider>
  );
}
