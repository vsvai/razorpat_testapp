import React from 'react';
import './productPage.css';
import { loadRazorpayScript } from "../utils/loadRazorpayScript";

// Add proper typing for Razorpay options
interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler?: (response: any) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

// Declare Razorpay for window object
declare global {
  interface Window {
    Razorpay: any;
  }
}

// Product data type
interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  originalPrice?: number;
}

// Sample product data
const products: Product[] = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    price: 2999,
    originalPrice: 4999,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop",
    description: "Premium quality wireless headphones with noise cancellation and 30-hour battery life."
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 8999,
    originalPrice: 12999,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop",
    description: "Track your fitness goals with GPS, heart rate monitor, and 7-day battery life."
  },
  {
    id: 3,
    name: "Portable Laptop Stand",
    price: 1499,
    originalPrice: 2499,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&h=300&fit=crop",
    description: "Ergonomic adjustable laptop stand for better posture and productivity."
  },
  {
    id: 4,
    name: "USB-C Fast Charger",
    price: 1999,
    originalPrice: 2999,
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=300&h=300&fit=crop",
    description: "65W fast charging adapter compatible with laptops, tablets, and smartphones."
  },
  {
    id: 5,
    name: "Mechanical Gaming Keyboard",
    price: 5499,
    originalPrice: 7999,
    image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=300&h=300&fit=crop",
    description: "RGB backlit mechanical keyboard with blue switches for gaming enthusiasts."
  },
];

// Product Card Component
const ProductCard: React.FC<{ product: Product }> = ({ product }) => {

  const handleCheckout = async (productId: number, productName: string, price: number) => {
    const res = await loadRazorpayScript();

    if (!res) {
      alert("Razorpay SDK failed to load. Are you online?");
      return;
    }

    try {
      // For now, just log the checkout action
      console.log(`Checkout initiated for ${productName} (ID: ${productId}) - ₹${price}`);
      const response = await fetch('https://bvwlm994-3001.inc1.devtunnels.ms/api/payments/create-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({price: price * 100, currency: 'INR', receipt: `receipt_${productId}`, notes: {} })
      });
      const data = await response.json();
      console.log(data.id);

      // Open Razorpay Checkout
      const options: RazorpayOptions = {
        key: 'rzp_test_RMCsYDsR93HsyM', //razorpay key id
        amount: price * 100, // amount in paise (smallest unit for INR)
        currency: 'INR',
        name: 'Your Company Name',
        description: `Purchase of ${productName}`,
        order_id: data.id, // This is the order_id created in the backend
        prefill: { //user details
          name: 'Test user',
          email: 'test.user@example.com',
          contact: '9999999999'
        },
        theme: {
          color: '#F37254'
        },
        handler: (response: any) => {
          console.log('Payment successful:', response);
          alert(`Payment successful! Payment ID: ${response.razorpay_payment_id}`);
          // Handle successful payment here
        },
        modal: {
          ondismiss: () => {
            console.log('Payment modal closed');
          }
        }
      };

      // Check if Razorpay is loaded
      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        console.error('Razorpay SDK not loaded');
        alert('Payment gateway not available. Please try again later.');
      }
    } catch (error) {
      console.error('Error during checkout:', error);
      alert('An error occurred during checkout. Please try again.');
    }
  };

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="product-card">
      <div className="product-image-container">
        <img src={product.image} alt={product.name} className="product-image" />
        {discountPercentage > 0 && (
          <div className="discount-badge">{discountPercentage}% OFF</div>
        )}
      </div>
      
      <div className="product-details">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        
        <div className="price-container">
          <span className="current-price">₹{product.price.toLocaleString()}</span>
          {product.originalPrice && (
            <span className="original-price">₹{product.originalPrice.toLocaleString()}</span>
          )}
        </div>
        
        <button 
          className="checkout-btn"
          onClick={() => handleCheckout(product.id, product.name, product.price)}
        >
          Buy Now
        </button>
      </div>
    </div>
  );
};

// Main Product Page Component
const ProductPage: React.FC = () => {
  return (
    <div className="product-page">
      <header className="page-header">
        <h1>Featured Products</h1>
        <p>Discover our amazing collection of tech products</p>
      </header>
      
      <div className="products-grid">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductPage;
