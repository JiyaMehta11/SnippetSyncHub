import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/apiService';

const Register = () => {

  const [data, setData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError('');

    if (data.password !== data.confirmPassword) {
      return setError('Passwords do not match');
    }

    try {

      setLoading(true);

      const res = await api.post('/auth/register', {
        username: data.username,
        email: data.email,
        password: data.password
      });

      console.log('REGISTER SUCCESS:', res.data);

      navigate('/login');

    } catch (err) {

      console.log('FULL ERROR:', err.response?.data);

      const errors = err.response?.data?.errors;

      if (Array.isArray(errors) && errors.length > 0) {

        console.log(errors);

        // Backend sends "message", not "msg"
        setError(errors[0].message);

      } else {

        setError(
          err.response?.data?.message || 'Registration failed'
        );
      }

    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <form className="auth-form" onSubmit={handleSubmit}>

        <h2 className="auth-title">Create Account</h2>

        {error && (
          <p className="error-msg">{error}</p>
        )}

        <div className="form-group">
          <input
            type="text"
            placeholder="Username"
            value={data.username}
            onChange={(e) =>
              setData({
                ...data,
                username: e.target.value
              })
            }
            required
          />
        </div>

        <div className="form-group">
          <input
            type="email"
            placeholder="Email"
            value={data.email}
            onChange={(e) =>
              setData({
                ...data,
                email: e.target.value
              })
            }
            required
          />
        </div>

        <div className="form-group">
          <input
            type="password"
            placeholder="Password"
            value={data.password}
            onChange={(e) =>
              setData({
                ...data,
                password: e.target.value
              })
            }
            required
          />
        </div>

      
        <div className="form-group">
          <input
            type="password"
            placeholder="Confirm Password"
            value={data.confirmPassword}
            onChange={(e) =>
              setData({
                ...data,
                confirmPassword: e.target.value
              })
            }
            required
          />
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Registering...' : 'Register'}
        </button>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Login</Link>
        </p>

      </form>
    </div>
  );
};

export default Register;