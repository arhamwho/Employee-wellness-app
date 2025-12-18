import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import PageLayout from '../components/PageLayout';
import Navbar from '../components/Navbar';
import './Register.css';

const stateCityMap = {
  Jharkhand: ['Jamshedpur', 'Jamadoba', 'West Bokaro', 'Noamundi', 'Chandil', 'Jagannathpur', 'Chaibasa'],
  Odisha: ['Bhubaneswar', 'Gopalpur', 'Meramandali', 'Kalinganagar', 'Bamnipal', 'Sukinda', 'Balasore', 'Athagarh'],
  Maharashtra: ['Khopoli'],
  'Uttar Pradesh': ['Sahibabad'],
  Punjab: ['Ludhiana'],
};

const themes = [
  'Agriculture',
  'Civil Society Engagement',
  'Communications',
  'Community development',
  'Digital & Analytics',
  'Disability',
  'Education',
  'Finance & Accounts',
  'Gender & CE',
  'Grassroot Governance and Decentralised Planning',
  'Infrastructure',
  'People',
  'Planning & Ananlytics',
  'Public Health',
  'Skill Development',
  'Sports',
  'Supply Chain',
  'Tribal Identity',
  'Urban dev',
  'Urban Habitat',
  'Workplace Ecosystem'
];

const designations = [
  'Account Assistant',
  'Accountant',
  'Accounts Officer',
  'Administrative Assistant',
  'Administrative Officer',
  'Adolescent Health Facilitator',
  'Auxiliary Nurse Midwifery',
  'Block Coordinator',
  'Block ICDS Coordinator',
  'Block Learning Coordinator',
  'Block Officer',
  'Branding Co-Ordinator',
  'Care Giver',
  'Care Taker',
  'Centre Associate',
  'Centre Coordinator',
  'Civil Engineer',
  'Cluster Coordinator- Jaga Mission',
  'Coach',
  'Community Facilitator',
  'Community Health Assistant',
  'Compliance Officer',
  'Dairy Development Coordinator',
  'Data Analyst',
  'Data Coordinator',
  'Dispatch Officer',
  'District Co-Ordinator',
  'District Data And Documentation Coordinator',
  'Doctor',
  'Driver',
  'Field Coordinator',
  'Field Team Coordinator',
  'Gardener',
  'General Nursing&Midwifery',
  'Graphic Designer',
  'Health Assistant',
  'Helper',
  'IT Officer',
  'Instructor',
  'It Trainer - Kaushalyan',
  'Junior Engineer',
  'Lab Technician',
  'Learning Facilitator',
  'Librarian',
  'MIS & Documentation Officer',
  'MOBILISATION OFFICER',
  'Mansi Mitra',
  'Master Trainer',
  'Medical Assistant',
  'Mis & Documentation Officer',
  'Monitoring Evaluation Officer',
  'Multi Purpose Health Facilitator',
  'Nutrition Facilitator',
  'OFFICE ASSISTANT',
  'Office Assistant',
  'Office Associate',
  'People Associate',
  'Pharmacist',
  'Physiotherapist',
  'Program Documentation Officer',
  'Program Officer',
  'Project Assistant',
  'Project Associate',
  'Project Associate_Samvaad Ecosystem',
  'Project Co Ordinator',
  'Project Coordinator',
  'Project Coordinator- Jaga Mission',
  'Rig Assistant',
  'Senior Accounts Officer',
  'Senior Instructor',
  'Shoe Technician',
  'Special Educator',
  'Sports Assistant',
  'Sports Coordinator',
  'Sr. Centre Associate',
  'Stitching Master',
  'Sub-Centre Associate',
  'Supervisor-Rig',
  'Supply Chain Officer',
  'Surveyor',
  'Teacher',
  'Training Officer',
  'Village Resource Person',
  'Workplace Eco System Officer'
];

const heightOptions = [
  { label: '150 cm (4\'11")', value: '150' },
  { label: '155 cm (5\'1")', value: '155' },
  { label: '160 cm (5\'3")', value: '160' },
  { label: '165 cm (5\'5")', value: '165' },
  { label: '170 cm (5\'7")', value: '170' },
  { label: '175 cm (5\'9")', value: '175' },
  { label: '180 cm (5\'11")', value: '180' },
  { label: '185 cm (6\'1")', value: '185' },
  { label: '190 cm (6\'3")', value: '190' }
];

const weightOptions = Array.from({ length: 17 }, (_, i) => {
  const w = 40 + i * 5;
  return { label: `${w} kg`, value: `${w}` };
});

const Register = () => {
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    theme: '',
    designation: '',
    state: '',
    city: '',
    date_of_birth: '',
    age: '',
    phone: '',
    ailments: '',
    height: '',
    weight: '',
    blood_group: '',
    role: 'employee',
  });

  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedForm = { ...form, [name]: value };

    if (name === 'date_of_birth') {
      const age = calculateAge(value);
      updatedForm.age = age;
    }

    // Clear city if state is changed
    if (name === 'state') {
      updatedForm.city = '';
    }

    setForm(updatedForm);
    // Clear any previous error messages when user types
    if (message) setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    // Simple password validation - just minimum length
    if (form.password.length < 4) {
      setMessage('Password must be at least 4 characters long');
      setIsLoading(false);
      return;
    }

    try {
      // Check server health first
      try {
        await axios.get(`${process.env.REACT_APP_API_URL}/health`, { timeout: 3000 });
      } catch (healthErr) {
        const errorMsg = 'Unable to connect to server. Please make sure the backend server is running on port 5001.';
        setMessage(errorMsg);
        showError(errorMsg);
        setIsLoading(false);
        return;
      }

      const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/register`, form, {
        timeout: 10000, // 10 second timeout
      });
      
      const { token, user } = res.data;

      if (!token || !user) {
        setMessage('Invalid response from server');
        setIsLoading(false);
        return;
      }

      // Clear any old tokens/data first
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      
      // Set new token and user data
      localStorage.setItem('token', token);
      localStorage.setItem('role', user.role);

      success('Account created successfully! Redirecting...');
      
      // Verify token works before redirecting
      try {
        const me = await axios.get(`${process.env.REACT_APP_API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000,
        });
        
        setTimeout(() => {
          if (me.data.role === 'admin') {
            window.location.href = '/admin-dashboard';
          } else {
            window.location.href = '/dashboard';
          }
        }, 500);
      } catch (verifyErr) {
        console.error('❌ Token verification failed:', verifyErr);
        setMessage('Account created but session verification failed. Please login.');
        showError('Account created but session verification failed. Please login.');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setTimeout(() => {
          navigate('/');
        }, 2000);
      }
    } catch (err) {
      console.error('Registration Error:', err);
      
      // Better error messages with toast notifications
      if (!err.response) {
        const errorMsg = 'Unable to connect to server. Please make sure the backend server is running on port 5001.';
        setMessage(errorMsg);
        showError(errorMsg);
      } else if (err.response.status === 400) {
        const errorMsg = err.response.data?.msg || 'Invalid information. Please check your details.';
        setMessage(errorMsg);
        showError(errorMsg);
      } else if (err.response.status === 500) {
        const errorMsg = 'Server error. Please try again later.';
        setMessage(errorMsg);
        showError(errorMsg);
      } else {
        const errorMsg = err.response?.data?.msg || 'Registration failed. Please check your information and try again.';
        setMessage(errorMsg);
        showError(errorMsg);
      }
      
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar activeTab="register" setActiveTab={() => {}} userName="" />
      <PageLayout>
        <div className="register-container">
          <div className="register-card">
            <div className="register-header">
              <h2>Create Your Account</h2>
              <p>Join the Employee Wellness Program</p>
            </div>

            <form className="register-form" onSubmit={handleSubmit}>
              {/* Name and Email Row */}
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              {/* Password Row */}
              <div className="form-group full-width">
                <label>Password *</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password (minimum 4 characters)"
                  minLength="4"
                />
              </div>

              {/* Phone and Blood Group Row */}
              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>

                <div className="form-group">
                  <label>Blood Group *</label>
                  <select
                    name="blood_group"
                    value={form.blood_group}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Blood Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date of Birth and Age Row */}
              <div className="form-row">
                <div className="form-group">
                  <label>Date of Birth *</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={form.date_of_birth}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    name="age"
                    value={form.age || ''}
                    readOnly
                    placeholder="Auto-calculated"
                    style={{ backgroundColor: '#f5f5f5' }}
                  />
                </div>
              </div>

              {/* Theme and Designation Row */}
              <div className="form-row">
                <div className="form-group">
                  <label>Theme *</label>
                  <select name="theme" value={form.theme} onChange={handleChange} required>
                    <option value="">Select Theme</option>
                    {themes.map((theme) => (
                      <option key={theme} value={theme}>{theme}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Designation *</label>
                  <select name="designation" value={form.designation} onChange={handleChange} required>
                    <option value="">Select Designation</option>
                    {designations.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* State and City Row */}
              <div className="form-row">
                <div className="form-group">
                  <label>State *</label>
                  <select name="state" value={form.state} onChange={handleChange} required>
                    <option value="">Select State</option>
                    {Object.keys(stateCityMap).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>City *</label>
                  <select 
                    name="city" 
                    value={form.city} 
                    onChange={handleChange} 
                    required
                    disabled={!form.state}
                  >
                    <option value="">{form.state ? 'Select City' : 'Select State First'}</option>
                    {form.state && stateCityMap[form.state].map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Height and Weight Row */}
              <div className="form-row">
                <div className="form-group">
                  <label>Height *</label>
                  <select name="height" value={form.height} onChange={handleChange} required>
                    <option value="">Select Height</option>
                    {heightOptions.map((h) => (
                      <option key={h.value} value={h.value}>{h.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Weight *</label>
                  <select name="weight" value={form.weight} onChange={handleChange} required>
                    <option value="">Select Weight</option>
                    {weightOptions.map((w) => (
                      <option key={w.value} value={w.value}>{w.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Ailments */}
              <div className="form-group full-width">
                <label>Medical Ailments (Optional)</label>
                <input
                  type="text"
                  name="ailments"
                  value={form.ailments}
                  onChange={handleChange}
                  placeholder="List any medical conditions or leave blank"
                />
              </div>

              <button type="submit" className="register-button" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="spinner"></span>
                    Registering...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>

              {message && (
                <div className={`message ${message.includes('failed') || message.includes('Invalid') ? 'error' : 'success'}`}>
                  {message}
                </div>
              )}

              <div className="login-link">
                Already have an account? <Link to="/">Sign In</Link>
              </div>
            </form>
          </div>
        </div>

        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-content">
              <div className="spinner"></div>
              <p>Creating your account...</p>
            </div>
          </div>
        )}
      </PageLayout>
    </>
  );
};

export default Register;
