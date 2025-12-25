import React from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css'; // Reuse your global styles

function LandingPage() {
  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="card shadow p-5 text-center" style={{ maxWidth: '900px', width: '200%', borderRadius: '17px' }}>
        <h2 className="mb-3 fw-bold">Student Book Support Hub</h2>
        <p className="text-muted mb-4">Welcome! Please login or sign up to continue.</p>
        <div className="d-flex justify-content-center gap-3">
        <Link to="/signup" className="btn btn-custom px-4 py-2">Signup</Link>
        <Link to="/login" className="btn btn-custom px-4 py-2">Login</Link>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
