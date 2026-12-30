import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";
import axios from "axios";

import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { API_BASE } from "../api";

const CartContext = createContext();

const API_URL = `${API_BASE}/cart`;

export function useCart() {
  return useContext(CartContext);
}

// My List is only for logged-in users and is saved in the database
// (cart_items table). Guests must log in before adding products.
export function CartProvider({ children }) {

  const { user } = useAuth();
  const { showToast } = useToast();

  const [cartItems, setCartItems] = useState([]);

  // Get the logged-in user's list from the backend
  const getCart = async (userId) => {
    try {
      const res = await axios.get(`${API_URL}/${userId}`);

      setCartItems(res.data);
    } catch (err) {
      console.log("Error fetching list:", err);
      showToast("Could not load your list from the server.", "error");
    }
  };

  // When a server call fails, show the message and reload the real list
  const handleError = (err, fallbackMessage) => {
    console.log(err);

    showToast(
      err.response?.data?.message || fallbackMessage,
      "error"
    );

    if (user) {
      getCart(user.id);
    }
  };

  // Load the list on login / page load; empty it on logout
  useEffect(() => {
    // Remove the old guest list saved by earlier versions of the site
    localStorage.removeItem("tawfeerCart");

    if (user) {
      getCart(user.id);
    } else {
      setCartItems([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // The screen updates straight away; the server call happens after.
  // Returns false when nobody is logged in
  const addToCart = (product) => {

    if (!user) {
      return false;
    }

    setCartItems((prevItems) => {

      const existingItem = prevItems.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1
              }
            : item
        );
      }

      return [
        ...prevItems,
        {
          ...product,
          quantity: 1
        }
      ];
    });

    axios
      .post(`${API_URL}/${user.id}`, {
        productId: product.id,
        quantity: 1
      })
      .catch((err) =>
        handleError(err, "Could not add the product to your list.")
      );

    return true;
  };

  const updateQuantity = async (productId, newQuantity) => {

    if (newQuantity < 1) {
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === productId
          ? {
              ...item,
              quantity: newQuantity
            }
          : item
      )
    );

    if (user) {
      try {
        await axios.put(`${API_URL}/${user.id}/${productId}`, {
          quantity: newQuantity
        });
      } catch (err) {
        handleError(err, "Could not update the quantity.");
      }
    }
  };

  const removeFromCart = async (productId) => {

    setCartItems((prevItems) =>
      prevItems.filter(
        (item) => item.id !== productId
      )
    );

    if (user) {
      try {
        await axios.delete(`${API_URL}/${user.id}/${productId}`);
      } catch (err) {
        handleError(err, "Could not remove the product.");
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);

    if (user) {
      try {
        await axios.delete(`${API_URL}/${user.id}`);
      } catch (err) {
        handleError(err, "Could not clear your list.");
      }
    }
  };

  // Send the list to the backend as an order.
  // Returns the server's answer (orderId, total, whatsappUrl).
  // Errors are passed on so the page can show them.
  const placeOrder = async () => {
    const res = await axios.post(
      `${API_BASE}/orders/${user.id}`
    );

    // The server already emptied the list in the database
    setCartItems([]);

    return res.data;
  };

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        totalPrice,
        totalItems
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
