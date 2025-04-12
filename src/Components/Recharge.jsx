import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBuilding,
  faMapMarkerAlt,
  faPhone,
  faWallet,
  faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';

const Recharge = () => {
  const { departmentId } = useParams();
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDepartmentData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:8000/departments/${departmentId}`);
        
        if (response.data.status === 'success') {
          setDepartment(response.data.data);
        } else {
          setError('Department not found.');
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching department:', err);
        setError('Failed to load department data.');
        setLoading(false);
      }
    };

    fetchDepartmentData();
  }, [departmentId]);

  if (loading) return <p>Loading department info...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: '20px' }}>
      <h2><FontAwesomeIcon icon={faBuilding} /> {department.name}</h2>
      <p><FontAwesomeIcon icon={faMapMarkerAlt} /> {department.address}</p>
      <p><FontAwesomeIcon icon={faPhone} /> Contact: {department.contact || 'N/A'}</p>
      <p><FontAwesomeIcon icon={faWallet} /> Budget: {department.budget || 'N/A'}</p>
      <p><FontAwesomeIcon icon={faCalendarAlt} /> Created At: {new Date(department.createdAt).toLocaleDateString()}</p>

      {/* Add shift booking form or additional actions here */}
    </div>
  );
};

export default Recharge;
