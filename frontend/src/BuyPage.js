import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import './BuyPage.css';

function BuyPage() {
  const { bookId } = useParams();
  const [buyerName, setBuyerName] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Set buyer name from localStorage on component mount
  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setBuyerName(storedUsername);
    }
  }, []);

  // Automatically confirm payment for COD
  useEffect(() => {
    if (paymentMethod === 'cod') {
      setPaymentConfirmed(true);
      setPaymentDetails('Cash on Delivery');
    } else {
      setPaymentConfirmed(false);
      setPaymentDetails('');
    }
  }, [paymentMethod]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  const handlePaymentConfirm = () => {
    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    if ((paymentMethod === 'upi' || paymentMethod === 'credit') && !paymentDetails) {
      alert(`Please enter your ${paymentMethod === 'upi' ? 'UPI' : 'credit card'} details`);
      return;
    }

    setPaymentConfirmed(true);
    alert('Payment confirmed!');
  };

    const handleSubmit = async (e) => {
  e.preventDefault();

  if (!paymentMethod) {
    alert("Please select a payment method before placing your order.");
    return;
  }

    const orderData = {
      buyerName,
      buyerAddress,
      paymentMethod,
      paymentDetails,
    };

    try {
      const response = await fetch(`http://127.0.0.1:8000/buy/${bookId}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const result = await response.json();
        setMessage(result.message || 'Order placed successfully!');
        setBuyerName('');
        setBuyerAddress('');
        setPaymentMethod('');
        setPaymentDetails('');
        setPaymentConfirmed(false);

        setTimeout(() => setMessage(''), 3000);
      } else {
        const error = await response.json();
        setMessage(error.error || 'Failed to place order.');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      setMessage('Error submitting order.');
      console.error('Order error:', err);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="buy-page">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
                <h2 className="navbar-brand mb-0">Student Book Support Hub</h2>
                <div className="ms-auto d-flex align-items-center">
                  {/* <Link className="nav-link text-white me-3" to="/book">Browse Books</Link> */}
                  <Link className="nav-link text-white me-3" to="/home">Home</Link>
                                <Link className="nav-link text-white me-3" to="/book">Browse Book</Link>
                
                  <Link className="nav-link text-white me-3" to="/order-history">Order History</Link>
                  <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
                </div>
              </nav>
     

      {/* Popup message */}
      {message && <div className="popup-message">{message}</div>}
    
      <h1 className="buy-heading">Buy Book</h1>

      <form onSubmit={handleSubmit} className="buyer-form">
        <label>
          Buyer Name:
          <input
            type="text"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            required
            readOnly
          />
        </label>

        <label>
          Buyer Address:
          <textarea
            value={buyerAddress}
            onChange={(e) => setBuyerAddress(e.target.value)}
            required
          ></textarea>
        </label>

<div className="form-group mt-3">
        <label>Select Payment Method:</label>
  <select
    className="form-control"
    value={paymentMethod}
    onChange={(e) => setPaymentMethod(e.target.value)}
    required
  >
    <option value="">-- Select --</option>
    <option value="cod">Cash on Delivery</option>
    <option value="upi">UPI</option>
    <option value="credit">Credit Card</option>
  </select>
  </div>

        {/* UPI Payment details */}
        {paymentMethod === 'upi' && (
          <label>
            UPI ID:
            <input
              type="text"
              value={paymentDetails}
              onChange={(e) => setPaymentDetails(e.target.value)}
              placeholder="Enter your UPI ID"
              required
            />
          </label>
        )}

        {/* Credit Card details */}
        {paymentMethod === 'credit' && (
          <div>
            <label>
              Card Number:
              <input
                type="text"
                value={paymentDetails}
                onChange={(e) => setPaymentDetails(e.target.value)}
                placeholder="Enter your credit card number"
                required
              />
            </label>
          </div>
        )}

        {/* Confirm payment button (only for UPI and credit) */}
        {paymentMethod !== 'cod' && !paymentConfirmed && (
          <button type="button" onClick={handlePaymentConfirm}>
            Confirm Payment
          </button>
        )}

        {/* Place order button */}
        <button type="submit" disabled={paymentMethod !== 'cod' && !paymentConfirmed}>
          Place Order
        </button>
      </form>
    </div>
  );
}

export default BuyPage;
