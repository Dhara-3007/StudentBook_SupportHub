import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  const featureCards = [
    {
      title: 'Browse Books by Course',
      desc: 'Easily explore academic books filtered by your course – no more confusion or wasted time.'
    },
    {
      title: 'Secure Orders & History',
      desc: 'Track all your orders with details like book images, prices, and payment method history at one glance.'
    },
    {
      title: 'Rate Your Purchases',
      desc: 'Share your feedback on books and help others choose better. Your opinion makes the system stronger.'
    }
  ];

  return (
    <div className="home-page">

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
        <h2 className="navbar-brand mb-0">Student Book Support Hub</h2>
        <div className="ms-auto d-flex align-items-center">
          <Link className="nav-link text-white me-3" to="/order-history">Order History</Link>
          <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section text-center text-white d-flex justify-content-center align-items-center">
        <div>
          <h1>Welcome to the Student Book Support Hub</h1>
          <p>One place for all your study needs books, notes, and more.</p>
          <Link to="/book" className="btn btn-primary mt-3 big-button">Start Exploring</Link>
        </div>
      </section>

      {/* Welcome Message */}
      <div className="text-end pe-4 mt-2 username-box">
        <small className="text-muted">Welcome, {username}</small>
      </div>

      {/* About + Why Side by Side */}
<section className="container my-5">
  <div className="row g-4">
    {/* About the Platform */}
    <div className="col-md-6">
      <motion.div
        className="content h-100"
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <h3 className="mb-3">About the Student Book Support Hub</h3>
        <p>
          The Student Book Support Hub is a one-stop digital solution crafted specifically for students to discover, access, and organize their academic learning resources.
        </p>
        <p>
          Whether you're looking for textbooks, shared notes, or a reliable way to track book orders – this platform supports you at every step. Built with Django and React, this project took time and dedication to meet real student needs.
        </p>
      </motion.div>
    </div>

    {/* Why It Matters */}
    <div className="col-md-6">
      <motion.div
        className="content h-100"
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        viewport={{ once: true }}
      >
        <h3 className="mb-3">Why This Platform Matters</h3>
      <ul>
  <li><strong>Everything in One Place:</strong> No more searching around – all your study stuff is here.</li>
  <li><strong>Save Time:</strong> Quickly find books and notes for your course without any hassle.</li>
  <li><strong>Help Each Other:</strong> Share notes, reviews, and support your classmates.</li>
  <li><strong>Use, Reuse, Repeat:</strong> Buy, borrow, and reuse books to save money and reduce waste.</li>
</ul>


        <p>
          We’re proud of this student-first platform — and excited to grow it further with your support.
        </p>
      </motion.div>
    </div>
  </div>
</section>


      {/* Feature Cards with Animation */}
      <section className="container my-5">
        <div className="row text-center g-4">
          {featureCards.map((card, index) => (
            <div key={index} className="col-md-4">
              <motion.div
                className="feature-card shadow-sm p-4 rounded h-100"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
              >
                <h5>{card.title}</h5>
                <p>{card.desc}</p>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white py-4 mt-auto">
        <div className="container text-center">
          <p className="mb-0">&copy; 2025 Student Book Support Hub. All rights reserved.</p>
          <small>Contact: supportstudentbookhub@gmail.com</small>
        </div>
      </footer>
    </div>
  );
};

export default Home;
