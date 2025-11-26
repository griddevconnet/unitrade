import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaUserPlus, FaShoppingBag, FaStore, FaArrowRight, FaArrowLeft, FaCheck, FaUserGraduate, FaEnvelope } from 'react-icons/fa';
import Layout from '../components/layout/Layout';
import { useAuth } from '../contexts/AuthContext';
import { showToast } from '../components/ui/Toast';
import logo from '../assets/logo.png';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    studentId: '',
    location: '',
    businessName: '',
    department: '',
    level: ''
  });
  
  const [role, setRole] = useState('buyer');
  const [sellerType, setSellerType] = useState('student'); // 'student' or 'other'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [emailVerified, setEmailVerified] = useState(false);
  const totalSteps = 3;
  
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Check if email is verified from location state
  useEffect(() => {
    if (location.state?.email && location.state?.verified) {
      setFormData(prev => ({
        ...prev,
        email: location.state.email
      }));
      setEmailVerified(true);
    } else if (!emailVerified) {
      // Redirect to email verification if not verified
      navigate('/verify-email');
    }
  }, [location.state, navigate, emailVerified]);
  
  // Step navigation functions
  const handleRoleChange = (val) => {
    setRole(val);
    setError('');
  };

  const handleSellerTypeChange = (e) => {
    setSellerType(e.target.value);
    setError('');
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setError('');
  };

  const nextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };
  
  // Validate current step
  const validateCurrentStep = () => {
    if (currentStep === 1) {
      // Validate account type and email
      if (!role) {
        setError('Please select your role');
        return false;
      }
      if (role === 'seller' && !sellerType) {
        setError('Please select seller type');
        return false;
      }
      if (!formData.email) {
        setError('Please enter your email address');
        return false;
      }
      return true;
    } else if (currentStep === 2) {
      // Validate personal information
      const requiredFields = ['firstName', 'lastName', 'phoneNumber', 'studentId'];
      for (const field of requiredFields) {
        if (!formData[field]) {
          setError(`Please fill in your ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
          return false;
        }
      }
      return true;
    } else if (currentStep === 3) {
      // Validate password and academic info
      if (!formData.department || !formData.level) {
        setError('Please fill in all required academic information');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return false;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return false;
      }
      return true;
    }
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if email is verified
    if (!emailVerified) {
      return setError('Your email is not verified. Please verify your email first.');
    }
    
    // Form validation
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    
    if (formData.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    
    // Required fields validation
    const requiredFields = [
      'email', 'password', 'firstName', 'lastName', 
      'phoneNumber', 'studentId', 'department', 'level'
    ];
    
    for (const field of requiredFields) {
      if (!formData[field]) {
        return setError(`Please fill in your ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
      }
    }
    
    try {
      setError('');
      setLoading(true);
      
      // Prepare user data object
      const userData = {
        email: formData.email,
        role: role,
        sellerType: role === 'seller' ? sellerType : null,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phoneNumber,
        studentId: role === 'seller' && sellerType === 'student' ? formData.studentId : null,
        businessName: role === 'seller' && sellerType === 'other' ? formData.businessName : null,
        location: formData.location,
        department: formData.department,
        level: formData.level,
        password: formData.password
      };
      
      // Call register function from auth context
      await register(userData);
      
      // Show success message
      showToast.success('Account created successfully! Redirecting...');
      
      // Redirect to home page after a short delay
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      console.error('Registration error:', err);
      
      let errorMessage = 'Failed to create an account. Please try again.';
      
      // Handle specific error cases
      if (err.response?.status === 400) {
        // Check for email already exists error
        if (err.response.data?.email?.[0]?.includes('already exists')) {
          errorMessage = 'This email is already registered. Please use a different email or login.';
        } else if (err.response.data?.non_field_errors) {
          // Handle other field validation errors
          errorMessage = err.response.data.non_field_errors[0];
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Show error toast
      showToast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="register-page-container">
        <div className="register-split-screen">
          <div className="register-left-panel">
            <div className="register-form-container">
              <img src={logo} alt="UniTrade Logo" className="register-logo" />
              <h2>Create Your Account</h2>
              <p className="step-indicator">Step {currentStep} of {totalSteps}</p>
              <div className="progress-bar-register">
                <div className="progress-register" style={{ width: `${(currentStep / totalSteps) * 100}%` }}></div>
              </div>

              {error && <div className="alert-danger">{error}</div>}

              <form onSubmit={handleSubmit} className="register-form">
                {/* Step 1: Account Type & Email */}
                {currentStep === 1 && (
                  <div className="step-content">
                    <div className="role-selection-section">
                      <h5>Choose Your Role</h5>
                      <div className="role-selector">
                        <button 
                          type="button" 
                          className={`role-btn ${role === 'buyer' ? 'active' : ''}`} 
                          onClick={() => handleRoleChange('buyer')}
                        >
                          <FaShoppingBag className="role-icon" />
                          <span>BUYER</span>
                        </button>
                        <button 
                          type="button" 
                          className={`role-btn ${role === 'seller' ? 'active' : ''}`} 
                          onClick={() => handleRoleChange('seller')}
                        >
                          <FaStore className="role-icon" />
                          <span>SELLER</span>
                        </button>
                      </div>
                      
                      {role === 'seller' && (
                        <div className="seller-type-group">
                          <h5>Seller Type</h5>
                          <div className="role-selector">
                            <button 
                              type="button" 
                              className={`role-btn ${sellerType === 'student' ? 'active' : ''}`} 
                              onClick={() => handleSellerTypeChange({ target: { value: 'student' } })}
                            >
                              <span>Student</span>
                            </button>
                            <button 
                              type="button" 
                              className={`role-btn ${sellerType === 'other' ? 'active' : ''}`} 
                              onClick={() => handleSellerTypeChange({ target: { value: 'other' } })}
                            >
                              <span>Professional</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="input-group-register">
                      <label>Email:</label>
                      <div className="input-with-icon verified">
                        <FaEnvelope className="input-icon" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter your email address"
                          readOnly={emailVerified}
                          disabled={emailVerified}
                        />
                      </div>
                      {emailVerified && <div className="email-verified-text"><FaCheck /> Email Verified</div>}
                    </div>
                    
                    <button type="button" onClick={nextStep} className="continue-btn">
                      CONTINUE <FaArrowRight />
                    </button>
                  </div>
                )}
                
                {/* Step 2: Personal Information */}
                {currentStep === 2 && (
                  <div className="step-content">
                    <div className="input-group-register">
                      <label>First Name:</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="Enter your first name"
                      />
                    </div>
                    
                    <div className="input-group-register">
                      <label>Last Name:</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Enter your last name"
                      />
                    </div>
                    
                    <div className="input-group-register">
                      <label>Phone Number:</label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    
                    {role === 'seller' && sellerType === 'student' && (
                      <div className="input-group-register">
                        <label>Student ID:</label>
                        <input
                          type="text"
                          name="studentId"
                          value={formData.studentId}
                          onChange={handleChange}
                          placeholder="Enter your student ID"
                        />
                      </div>
                    )}
                    
                    {role === 'seller' && sellerType === 'other' && (
                      <div className="input-group-register">
                        <label>Business Name:</label>
                        <input
                          type="text"
                          name="businessName"
                          value={formData.businessName}
                          onChange={handleChange}
                          placeholder="Enter your business name"
                        />
                      </div>
                    )}
                    
                    <div className="input-group-register">
                      <label>Location:</label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="Enter your location"
                      />
                    </div>
                    
                    <div className="nav-buttons">
                      <button type="button" onClick={prevStep} className="back-btn">
                        <FaArrowLeft /> BACK
                      </button>
                      <button type="button" onClick={nextStep} className="continue-btn">
                        CONTINUE <FaArrowRight />
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Step 3: Academic & Password */}
                {currentStep === 3 && (
                  <div className="step-content">
                    <div className="input-group-register">
                      <label>Department:</label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        placeholder="Enter your department"
                      />
                    </div>
                    
                    <div className="input-group-register">
                      <label>Level:</label>
                      <select
                        name="level"
                        value={formData.level}
                        onChange={handleChange}
                        className="select-input"
                      >
                        <option value="">Select your level</option>
                        <option value="100">100 Level</option>
                        <option value="200">200 Level</option>
                        <option value="300">300 Level</option>
                        <option value="400">400 Level</option>
                        <option value="500">500 Level</option>
                      </select>
                    </div>
                    
                    <div className="input-group-register">
                      <label>Password:</label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                      />
                    </div>
                    
                    <div className="input-group-register">
                      <label>Confirm Password:</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm your password"
                      />
                    </div>
                    
                    <div className="nav-buttons">
                      <button type="button" onClick={prevStep} className="back-btn">
                        <FaArrowLeft /> BACK
                      </button>
                      <button type="submit" disabled={loading} className="submit-btn">
                        {loading ? 'Creating Account...' : 'CREATE ACCOUNT'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
              
              <p className="login-link-p">Already have an account? <Link to="/login">Login</Link></p>
            </div>
          </div>
          <div className="register-right-panel">
            <div className="cta-content">
              <FaUserGraduate className="cta-icon" />
              <h2>Join UniTrade</h2>
              <p>Become part of a trusted academic marketplace. Buy, sell, and discover amazing products from students and professionals.</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Register;
