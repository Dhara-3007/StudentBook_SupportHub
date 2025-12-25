import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Book.css';

function Book() {
  const [books, setBooks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:8000/api/accounts/courses/')
      .then((response) => response.json())
      .then((data) => {
        setCourses(data);
      })
      .catch((error) => console.error('Error fetching courses:', error));
  }, []);

  useEffect(() => {
    let url = 'http://127.0.0.1:8000/books/';
    if (selectedCourse !== 'All') {
      url += `?course=${selectedCourse}`;
    }
    fetch(url)
      .then((res) => res.json())
      .then((data) => setBooks(data))
      .catch((err) => console.error('Error fetching books:', err));
  }, [selectedCourse]);

  const handleCourseChange = (event) => {
    const selectedId = event.target.value;
    setSelectedCourse(selectedId);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="container-fluid home-container p-0">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
        <h2 className="navbar-brand mb-0">Student Book Support Hub</h2>
        <div className="ms-auto d-flex align-items-center">
          <Link className="nav-link text-white me-3" to="/home">Home</Link>
          <Link className="nav-link text-white me-3" to="/order-history">Order History</Link>
          <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="page-content">
        <h1>Explore Book</h1>
      </div>

      <div className="filter-container">
        <label htmlFor="course-select">Filter by Course:</label>
        <select
          id="course-select"
          value={selectedCourse}
          onChange={handleCourseChange}
        >
          <option value="All">All Courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
      </div>

      <div className="book-container">
        {books.length > 0 ? (
          books.map((book) => (
            <div className="book-card" key={book.id}>
              {book.image ? (
                <img
                  src={book.image}
                  alt={book.title}
                  className="book-image"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/default-book-cover.png';
                  }}
                />
              ) : (
                <p className="no-image">No image available</p>
              )}
              <div className="book-info">
                <div className="book-title"><b>Title:</b> {book.title}</div>
                <div className="book-author"><b>Author:</b> {book.author}</div>
                <div className="book-isbn"><b>ISBN:</b> {book.isbn}</div>
                <div className="book-price"><b>Price:</b> ₹{book.rs}</div>
                <div><b>Uploaded By:</b> {book.user}</div>
                <div><b>Course:</b> {book.course ? book.course.name : 'N/A'}</div>
                <Link to={`/buy/${book.id}`} className="buy-button">Buy</Link>
              </div>
            </div>
          ))
        ) : (
          <p className="no-books">No books available.</p>
        )}
      </div>
    </div>
  );
}

export default Book;
