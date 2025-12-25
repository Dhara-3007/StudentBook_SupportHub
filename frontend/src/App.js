import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Signup from './Signup';
import Login from './Login';
import Home from './Home';
import Book from './book';
import BuyPage from './BuyPage';
import OrderHistoryPage from './OrderHistoryPage';
import LandingPage from './LandingPage';
import LoginChoice from './LoginChoice'; // ✅ Import

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<LoginChoice />} />
        <Route path="/login/website" element={<Login />} /> 
        <Route path="/home" element={<Home />} />
        <Route path="/book" element={<Book />} />
        <Route path="/buy/:bookId" element={<BuyPage />} />
        <Route path="/order-history" element={<OrderHistoryPage />} />
      </Routes>
    </Router>
  );
}

export default App;
