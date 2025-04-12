import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

function DepartmentDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [departmentData, setDepartmentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Slab state
  const [permanentSlab, setPermanentSlab] = useState({
    purpose: '',
    numberOfHours: ''
  });
  
  const [temporarySlab, setTemporarySlab] = useState({
    note: '',
    validHours: ''
  });
  
  // Profile state
  const [profile, setProfile] = useState({
    name: '',
    contact: '',
    socialMediaLinks: '',
    address: ''
  });
  
  // Timer state
  const [timerLabel, setTimerLabel] = useState('');
  const [timerHours, setTimerHours] = useState('');
  
  useEffect(() => {
    checkDepartmentLogin();
  }, []);
  
  const checkDepartmentLogin = () => {
    // Check if department is already logged in from localStorage
    const departmentToken = localStorage.getItem('departmentToken');
    const departmentInfo = localStorage.getItem('departmentInfo');
    
    if (departmentToken && departmentInfo) {
      setIsLoggedIn(true);
      setDepartmentData(JSON.parse(departmentInfo));
      setLoading(false);
      fetchDepartmentData(JSON.parse(departmentInfo)._id);
    } else {
      setLoading(false);
    }
  };
  
  const fetchDepartmentData = async (departmentId) => {
    try {
      // Replace with actual endpoint when available
      const response = await axios.get(`${API_BASE_URL}/departments/${departmentId}`);
      
      if (response.data.status === 'success') {
        setDepartmentData(response.data.data);
        
        // Set profile data
        setProfile({
          name: response.data.data.name || '',
          contact: response.data.data.contact || '',
          socialMediaLinks: response.data.data.socialMediaLinks || '',
          address: response.data.data.address || ''
        });
      } else {
        setError('Failed to fetch department data');
      }
    } catch (err) {
      setError('Error connecting to server');
      console.error(err);
    }
  };
  
  const handleDepartmentLogin = async () => {
    // In a real implementation, this would make an API call
    // For now, we'll simulate login success
    
    const mockDepartmentData = {
      _id: 'dept123',
      name: 'IT Department',
      contact: 'it@example.com',
      address: '123 Tech Street',
      socialMediaLinks: 'twitter.com/itdept'
    };
    
    // Store department info in localStorage for persistent login
    localStorage.setItem('departmentToken', 'sample-token-12345'); 
    localStorage.setItem('departmentInfo', JSON.stringify(mockDepartmentData));
    
    setDepartmentData(mockDepartmentData);
    setIsLoggedIn(true);
    
    // Set initial profile data
    setProfile({
      name: mockDepartmentData.name,
      contact: mockDepartmentData.contact,
      socialMediaLinks: mockDepartmentData.socialMediaLinks,
      address: mockDepartmentData.address
    });
  };
  
  const handleLogout = () => {
    localStorage.removeItem('departmentToken');
    localStorage.removeItem('departmentInfo');
    setIsLoggedIn(false);
    setDepartmentData(null);
  };
  
  const updatePermanentSlab = async (e) => {
    e.preventDefault();
    
    try {
      // Replace with actual API endpoint when available
      const response = await axios.post(`${API_BASE_URL}/update-permanent-slab`, {
        departmentId: departmentData._id,
        purpose: permanentSlab.purpose,
        numberOfHours: permanentSlab.numberOfHours,
        timerLabel: timerLabel,
        timerHours: timerHours
      });
      
      if (response.data.status === 'success') {
        alert('Permanent slab updated successfully');
      } else {
        setError('Failed to update permanent slab');
      }
    } catch (err) {
      setError('Error connecting to server');
      console.error(err);
    }
  };
  
  const submitTemporarySlab = async (e) => {
    e.preventDefault();
    
    try {
      // Replace with actual API endpoint when available
      const response = await axios.post(`${API_BASE_URL}/submit-temporary-slab`, {
        departmentId: departmentData._id,
        note: temporarySlab.note,
        validHours: temporarySlab.validHours,
        timerLabel: timerLabel,
        timerHours: timerHours
      });
      
      if (response.data.status === 'success') {
        alert('Temporary slab submitted successfully');
        // Reset form
        setTemporarySlab({
          note: '',
          validHours: ''
        });
      } else {
        setError('Failed to submit temporary slab');
      }
    } catch (err) {
      setError('Error connecting to server');
      console.error(err);
    }
  };
  
  const updateProfile = async (e) => {
    e.preventDefault();
    
    try {
      // Replace with actual API endpoint when available
      const response = await axios.put(`${API_BASE_URL}/update-department/${departmentData._id}`, {
        name: profile.name,
        contact: profile.contact,
        socialMediaLinks: profile.socialMediaLinks,
        address: profile.address
      });
      
      if (response.data.status === 'success') {
        alert('Profile updated successfully');
        // Update local department data
        setDepartmentData({
          ...departmentData,
          name: profile.name,
          contact: profile.contact,
          socialMediaLinks: profile.socialMediaLinks,
          address: profile.address
        });
        
        // Also update localStorage
        localStorage.setItem('departmentInfo', JSON.stringify({
          ...departmentData,
          name: profile.name,
          contact: profile.contact,
          socialMediaLinks: profile.socialMediaLinks,
          address: profile.address
        }));
      } else {
        setError('Failed to update profile');
      }
    } catch (err) {
      setError('Error connecting to server');
      console.error(err);
    }
  };
  
  // If still loading
  if (loading) {
    return <div>Loading...</div>;
  }
  
  // If not logged in, show department login screen
  if (!isLoggedIn) {
    return (
      <div className="department-login-screen">
        <h1>Department Login</h1>
        
        {/* This would be replaced with proper form and API integration */}
        <button onClick={handleDepartmentLogin}>
          Login as Department
        </button>
        
        <p>If you don't see the Department Login option in your Employee Dashboard, please contact Admin to activate your department.</p>
      </div>
    );
  }
  
  // If logged in, show department dashboard
  return (
    <div className="department-dashboard">
      <div className="dashboard-header">
        <h1>Department Dashboard - {departmentData.name}</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="dashboard-sections">
        {/* Slab Entry System */}
        <div className="slab-entry-section">
          <h2>Slab Entry System</h2>
          
          {/* Permanent Slab */}
          <div className="permanent-slab">
            <h3>Permanent Slab</h3>
            <form onSubmit={updatePermanentSlab}>
              <div>
                <label>Purpose (Why is this shift being offered today?):</label>
                <input 
                  type="text" 
                  value={permanentSlab.purpose}
                  onChange={(e) => setPermanentSlab({...permanentSlab, purpose: e.target.value})}
                  required
                />
              </div>
              
              <div>
                <label>Number of Hours:</label>
                <input 
                  type="number" 
                  value={permanentSlab.numberOfHours}
                  onChange={(e) => setPermanentSlab({...permanentSlab, numberOfHours: e.target.value})}
                  required
                />
              </div>
              
              <div className="timer-settings">
                <h4>Timer Settings</h4>
                <div>
                  <label>Timer Label (optional):</label>
                  <input 
                    type="text" 
                    placeholder="e.g., Morning Rush, Lunch Batch"
                    value={timerLabel}
                    onChange={(e) => setTimerLabel(e.target.value)}
                  />
                </div>
                
                <div>
                  <label>Valid for (hours):</label>
                  <input 
                    type="number" 
                    value={timerHours}
                    onChange={(e) => setTimerHours(e.target.value)}
                  />
                </div>
              </div>
              
              <button type="submit">Update Permanent Slab</button>
            </form>
          </div>
          
          {/* Temporary Slab */}
          <div className="temporary-slab">
            <h3>Temporary Slab</h3>
            <form onSubmit={submitTemporarySlab}>
              <div>
                <label>Note (Why is this slab temporary?):</label>
                <textarea 
                  value={temporarySlab.note}
                  onChange={(e) => setTemporarySlab({...temporarySlab, note: e.target.value})}
                  required
                />
              </div>
              
              <div>
                <label>Valid for (hours):</label>
                <input 
                  type="number" 
                  value={temporarySlab.validHours}
                  onChange={(e) => setTemporarySlab({...temporarySlab, validHours: e.target.value})}
                  required
                />
              </div>
              
              <div className="timer-settings">
                <h4>Timer Settings</h4>
                <div>
                  <label>Timer Label (optional):</label>
                  <input 
                    type="text" 
                    placeholder="e.g., Morning Rush, Lunch Batch"
                    value={timerLabel}
                    onChange={(e) => setTimerLabel(e.target.value)}
                  />
                </div>
                
                <div>
                  <label>Valid for (hours):</label>
                  <input 
                    type="number" 
                    value={timerHours}
                    onChange={(e) => setTimerHours(e.target.value)}
                  />
                </div>
              </div>
              
              <button type="submit">Submit Temporary Slab</button>
            </form>
          </div>
        </div>
        
        {/* Department Profile Section */}
        <div className="department-profile-section">
          <h2>Department Profile</h2>
          <form onSubmit={updateProfile}>
            <div>
              <label>Name:</label>
              <input 
                type="text" 
                value={profile.name}
                onChange={(e) => setProfile({...profile, name: e.target.value})}
                required
              />
            </div>
            
            <div>
              <label>Contact Info:</label>
              <input 
                type="text" 
                value={profile.contact}
                onChange={(e) => setProfile({...profile, contact: e.target.value})}
                required
              />
            </div>
            
            <div>
              <label>Social Media Links:</label>
              <input 
                type="text" 
                value={profile.socialMediaLinks}
                onChange={(e) => setProfile({...profile, socialMediaLinks: e.target.value})}
              />
            </div>
            
            <div>
              <label>Address:</label>
              <textarea 
                value={profile.address}
                onChange={(e) => setProfile({...profile, address: e.target.value})}
                required
              />
            </div>
            
            <div className="profile-image">
              <h4>Profile Image</h4>
              {departmentData.photo ? (
                <img src={departmentData.photo} alt={departmentData.photoAlt || departmentData.name} />
              ) : (
                <p>No profile image available. Only admin can update this.</p>
              )}
            </div>
            
            <button type="submit">Update Profile</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default DepartmentDashboard;