import React from 'react';
import { useNavigate } from 'react-router-dom';

const LoginChoice = () => {
  const navigate = useNavigate();

  const handleWebsiteLogin = () => {
    navigate('/login/website');
  };

  const handleDashboardLogin = () => {
    window.location.href = 'http://127.0.0.1:8000/admin';
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Student Book Support Hub</h2>
        <p style={styles.subtitle}>Welcome! Choose Login Type...</p>
        <div style={styles.buttonGroup}>
          <button onClick={handleWebsiteLogin} style={styles.button}>Website Login</button>
          <button onClick={handleDashboardLogin} style={styles.button}>Dashboard Login</button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    height: '100vh',
    backgroundColor: '#8a9a8a', // soft green background
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '40px',
    borderRadius: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    textAlign: 'center',
    width: '90%',
    maxWidth: '500px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '10px',
    color: '#133A32',
  },
  subtitle: {
    fontSize: '18px',
    marginBottom: '30px',
    color: '#555',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'center',
    gap: '15px',
    flexWrap: 'wrap',
  },
  button: {
    backgroundColor: '#133A32',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
    minWidth: '150px',
  },
};

export default LoginChoice;
