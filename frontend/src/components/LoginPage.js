import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login, registerUser } from '../services/api';
import './LoginPage.css';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const data = await login(email, password, role);
        loginUser(data.user, data.token);
        if (role === 'admin') navigate('/admin');
        else navigate('/events');
      } else {
        const data = await registerUser(name, email, password, mobile);
        loginUser(data.user, data.token);
        navigate('/events');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoLogin = () => {
    if (role === 'admin') {
      setEmail('admin@college.com');
      setPassword('password');
    } else {
      setEmail('student@college.com');
      setPassword('password');
    }
  };

  return (
    <div className="login-wrapper fade-in">
      <div className="login-box glass-pane">
        <div className="login-header">
          <h1>🎓 Welcome to College Events</h1>
          <p>{isLogin ? 'Login to continue' : 'Create a student account'}</p>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <div className="role-tabs">
          {isLogin ? (
            <>
              <button className={role === 'student' ? 'active' : ''} onClick={() => { setRole('student'); setError(''); }}>Student</button>
              <button className={role === 'admin' ? 'active' : ''} onClick={() => { setRole('admin'); setError(''); }}>Admin</button>
            </>
          ) : (
            <div className="register-notice">Student Registration Only</div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Mobile Number (10 digits)</label>
              <input type="text" className="form-control" value={mobile} onChange={(e) => setMobile(e.target.value)} pattern="\d{10}" title="Must be 10 digits" required />
            </div>
          )}

          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? 'Processing...' : (isLogin ? 'Login Now' : 'Create Account')}
          </button>
        </form>

        <div className="login-footer">
          {isLogin ? (
            <p>New student? <span className="text-link" onClick={() => { setIsLogin(false); setRole('student'); setError(''); }}>Register here</span></p>
          ) : (
            <p>Already registered? <span className="text-link" onClick={() => setIsLogin(true)}>Login here</span></p>
          )}

          {isLogin && (
            <button className="btn btn-outline demo-btn" onClick={setDemoLogin} type="button">
              Fill Demo {role === 'admin' ? 'Admin' : 'Student'} Credentials
            </button>
          )}
        </div>
      </div>
    </div>
  );
}