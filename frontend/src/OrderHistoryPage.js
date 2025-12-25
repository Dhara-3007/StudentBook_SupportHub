import React, { useState, useEffect , useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './OrderHistoryPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';

function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [ratings, setRatings] = useState({});
  const [ratingMessage, setRatingMessage] = useState({});
  const [showPopup, setShowPopup] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch orders with pagination
 const fetchOrders = useCallback(async () => {
    const username = localStorage.getItem('username');
    if (!username) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/accounts/orders/${username}/?page=${page}`);
      if (response.ok) {
        const data = await response.json();

        setOrders(data.results || []);
        setTotalPages(Math.ceil(data.count / 5)); // assuming page_size=5

        const existingRatings = {};
        (data.results || []).forEach(order => {
          if (order.rating) {
            existingRatings[order.id] = order.rating;
          }
        });
        setRatings(existingRatings);

      } else {
        console.error('Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  }, [navigate, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  const handleRatingChange = (orderId, value) => {
    setRatings((prev) => ({ ...prev, [orderId]: value }));
    setCurrentOrderId(orderId);
    setShowPopup(true);
  };

  const handleRatingMessageChange = (e) => {
    setRatingMessage((prev) => ({ ...prev, [currentOrderId]: e.target.value }));
  };

  const submitRating = async () => {
    const orderId = currentOrderId;
    const message = ratingMessage[orderId] || "";
    try {
      const response = await fetch(`http://127.0.0.1:8000/orders/rate/${orderId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: ratings[orderId], message }),
      });

      if (response.ok) {
        alert('Rating and message submitted!');
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order.id === orderId ? { ...order, rating: ratings[orderId], rating_message: message } : order
          )
        );
        setShowPopup(false);
      } else {
        alert('Failed to submit rating and message.');
      }
    } catch (error) {
      console.error('Rating error:', error);
    }
  };

  const removeRating = async (orderId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/orders/rate/${orderId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: null, message: "" }),
      });

      if (response.ok) {
        setRatings((prev) => ({ ...prev, [orderId]: null }));
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order.id === orderId ? { ...order, rating: null, rating_message: "" } : order
          )
        );
        alert('Rating removed.');
      } else {
        alert('Failed to remove rating.');
      }
    } catch (error) {
      console.error('Error removing rating:', error);
    }
  };
  const paymentMethodLabels = {
  cod: "Cash on Delivery",
  credit: "Credit Card",
  upi: "UPI",
  
};

  return (
    <div className="container-fluid home-container p-0">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
        <h2 className="navbar-brand mb-0">Student Book Support Hub</h2>
        <div className="ms-auto d-flex align-items-center">
          <Link className="nav-link text-white me-3" to="/home">Home</Link>
          <Link className="nav-link text-white me-3" to="/book">Browse Book</Link>
          <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="page-content p-3">
        <h1>Your Order History</h1>
        
        <div className="orders-list">
          {orders.length === 0 ? (
            <p>No orders found.</p>
          ) : (
            <>
              {/* TABLE VIEW */}
              <table className="orders-table table table-striped">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Price</th>
                    <th>Order Date</th>
                    <th>Buyer Address</th>
                    <th>Status</th>
                    <th>Payment Method</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <img
                          src={order.book_image}
                          alt={order.book_title}
                          className="book-image"
                         style={{ width: '60px', height: 'auto', borderRadius: '4px' }}
                        />
                      </td>
                      <td>{order.book_title}</td>
                      <td>₹{order.book_price}</td>
                      <td>{new Date(order.created_at).toLocaleString()}</td>
                      <td>{order.buyer_address}</td>
                      <td>
                        <span className={`status-badge ${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{paymentMethodLabels[order.payment_method] || '-'}</td>
                      <td>
                        {order.status === 'Delivered' ? (
                          order.rating ? (
                            <>
                              <strong>{order.rating} ⭐</strong>
                              <div className="mt-2">
                                <button
                                  className="btn btn-outline-danger btn-sm"
                                  onClick={() => removeRating(order.id)}
                                >
                                  Remove
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="star-rating">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                  key={star}
                                  style={{
                                    cursor: 'pointer',
                                    color: star <= (ratings[order.id] || 0) ? 'gold' : 'gray',
                                    fontSize: '1.2rem',
                                  }}
                                  onClick={() => handleRatingChange(order.id, star)}
                                >
                                  ★
                                </span>
                              ))}
                            </div>
                          )
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination Controls */}
<div className="pagination-controls mt-3 d-flex justify-content-center align-items-center gap-3" style={{ userSelect: "none" }}>

  {/* Prev Button */}
  <button
    onClick={() => { if (page > 1) setPage(page - 1); }}
    disabled={page === 1}
  >
    Prev
  </button>

  {/* Page Numbers as plain text */}
  {[...Array(totalPages).keys()].map((_, i) => {
    const pageNumber = i + 1;
    const isActive = page === pageNumber;
    return (
      <span
        key={pageNumber}
        onClick={() => setPage(pageNumber)}
        style={{
          cursor: 'pointer',
          color: isActive ? 'black' : 'blue',  // active page is dark, others blue
          fontWeight: isActive ? 'bold' : 'normal',
          userSelect: 'none',
        }}
      >
        {pageNumber}
      </span>
    );
  })}

  {/* Next Button */}
  <button
    onClick={() => { if (page < totalPages) setPage(page + 1); }}
    disabled={page === totalPages}
  >
    Next
  </button>
</div>


              {/* CARD VIEW FOR MOBILE */}
              <div className="orders-cards d-block d-md-none mt-4">
                {orders.map(order => (
                  <div key={order.id} className="order-card card mb-3 p-3">
                    <img
                      src={`http://127.0.0.1:8000${order.book_image}`}
                      alt={order.book_title}
                      className="book-image mb-2"
                      style={{ maxWidth: '100%', height: 'auto', borderRadius: '4px' }}
                    />
                    <h5>{order.book_title}</h5>
                    <p><strong>Price:</strong> ₹{order.book_price}</p>
                    <p><strong>Order Date:</strong> {new Date(order.created_at).toLocaleString()}</p>
                    <p><strong>Buyer Address:</strong> {order.buyer_address}</p>
                    <p>
                      <strong>Status:</strong>{' '}
                      <span className={`status-badge ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </p>
                    <p><strong>Payment Method:</strong> {paymentMethodLabels[order.payment_method] || '-'}</p>
                    <div className="rating-section">
                      {order.status === 'Delivered' ? (
                        order.rating ? (
                          <>
                            <strong>{order.rating} ⭐</strong>
                            <button
                              className="btn btn-outline-danger btn-sm mt-2"
                              onClick={() => removeRating(order.id)}
                            >
                              Remove
                            </button>
                          </>
                        ) : (
                          <div
                            className="star-rating"
                            onClick={() => handleRatingChange(order.id, 5)}
                            style={{ cursor: 'pointer', fontSize: '1.5rem', color: 'gold' }}
                          >
                            ★★★★★
                          </div>
                        )
                      ) : (
                        "-"
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h3>Leave a Message for Your Rating</h3>
            <textarea
              className="form-control"
              value={ratingMessage[currentOrderId] || ""}
              onChange={handleRatingMessageChange}
              placeholder="Write your message..."
            />
            <div className="mt-3 d-flex gap-2 justify-content-end">
              <button className="btn btn-primary" onClick={submitRating}>
                Submit Rating
              </button>
              <button className="btn btn-secondary" onClick={() => setShowPopup(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderHistoryPage;