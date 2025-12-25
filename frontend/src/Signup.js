// src/components/Signup.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import './Signup.css';

const Signup = () => {
  const navigate = useNavigate();

  // ---------- form state ----------
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    course: '',
    sem: '',
    contact_number: '',
  });

  // ---------- course dropdown ----------
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await axios.get('http://127.0.0.1:8000/api/accounts/courses/');
        setCourses(data);
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };
    fetchCourses();
  }, []);

  // ---------- handlers ----------
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:8000/api/accounts/register/', formData);
      alert('Signup successful! Please login.');
      navigate('/login');
    } catch (err) {
      console.error(err);
      alert('Signup failed! Please try again.');
    }
  };

  // ---------- render ----------
  return (
    <div className="signup-container">
      <div className="signup-card">
        <h3 className="signup-title">Sign Up</h3>

        <form onSubmit={handleSubmit}>
          <input
            name="username"
            type="text"
            className="form-control"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            className="form-control"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            name="password"
            type="password"
            className="form-control"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <select
            name="course"
            className="form-control"
            value={formData.course}
            onChange={handleChange}
            required
          >
            <option value="">Select Course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            name="sem"
            type="number"
            className="form-control"
            placeholder="Semester (1–10)"
            min="1"
            max="10"
            value={formData.sem}
            onChange={handleChange}
            required
          />

          <input
            name="contact_number"
            type="text"
            className="form-control"
            placeholder="Contact Number"
            pattern="^\+?\d{9,15}$"
            title="Enter 9–15 digits, optionally starting with +"
            value={formData.contact_number}
            onChange={handleChange}
            required
          />

          <button type="submit" className="btn-custom">
            Sign Up
          </button>
        </form>

        <p className="signup-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
