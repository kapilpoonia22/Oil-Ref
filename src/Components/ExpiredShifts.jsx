import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from "@/hooks/use-toast";

const ExpiredShifts = () => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [expiredShifts, setExpiredShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchExpiredShifts = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/api/expired-shifts');
        
        if (!response.ok) {
          throw new Error('Failed to fetch expired shifts');
        }
        
        const data = await response.json();
        
        if (data.status === 'success') {
          setExpiredShifts(data.data);
        } else {
          throw new Error(data.message || 'Failed to fetch expired shifts');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching expired shifts:', err);
        setError(err.message || 'Failed to fetch expired shifts');
        setLoading(false);
      }
    };
    
    fetchExpiredShifts();
  }, []);
  
  const handleResetShift = async (shiftId) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "You need to be logged in to perform this action.",
        variant: "destructive"
      });
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/reset-expired-shift/${shiftId}`, {
        method: 'POST',
        headers: {
          'Authorization': localStorage.getItem('token')
        }
      });
      
      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        toast({
          title: "Shift reset",
          description: "The shift has been reset successfully.",
        });
        
        // Update the list by removing the reset shift
        setExpiredShifts(expiredShifts.filter(shift => shift.id !== shiftId));
      } else {
        throw new Error(data.message || 'Failed to reset shift');
      }
    } catch (err) {
      console.error('Error resetting shift:', err);
      toast({
        title: "Error",
        description: err.message || "Failed to reset shift",
        variant: "destructive"
      });
    }
  };
  
  const handleArchiveShift = async (shiftId) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "You need to be logged in to perform this action.",
        variant: "destructive"
      });
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/archive-expired-shift/${shiftId}`, {
        method: 'POST',
        headers: {
          'Authorization': localStorage.getItem('token')
        }
      });
      
      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        toast({
          title: "Shift archived",
          description: "The shift has been archived successfully.",
        });
        
        // Update the list by removing the archived shift
        setExpiredShifts(expiredShifts.filter(shift => shift.id !== shiftId));
      } else {
        throw new Error(data.message || 'Failed to archive shift');
      }
    } catch (err) {
      console.error('Error archiving shift:', err);
      toast({
        title: "Error",
        description: err.message || "Failed to archive shift",
        variant: "destructive"
      });
    }
  };
  
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading expired shifts...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-6">
          <h3 className="text-lg font-medium">Error</h3>
          <p className="mt-2">{error}</p>
          <button 
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-4 py-5 sm:p-6">
          <div className="sm:flex sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Expired Shifts</h2>
              <p className="mt-1 text-sm text-gray-600">View and manage expired shifts across all departments.</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <button 
                type="button" 
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                onClick={() => {
                  if (expiredShifts.length > 0) {
                    // Use browser's print functionality to "export" the data
                    window.print();
                  } else {
                    toast({
                      title: "No data to export",
                      description: "There are no expired shifts to export.",
                      variant: "destructive"
                    });
                  }
                }}
              >
                <i className="fas fa-download -ml-1 mr-2"></i>
                Export
              </button>
            </div>
          </div>
          
          {/* Expired Shifts Table */}
          {expiredShifts.length > 0 ? (
            <div className="mt-8 flex flex-col">
              <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Department</th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Category</th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Location</th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Shift Hours</th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Expired</th>
                          <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {expiredShifts.map((shift) => (
                          <tr key={shift.id || shift._id}>
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{shift.name}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{shift.category}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{shift.address || shift.location}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{shift.shiftHours} hours</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-red-600">
                              {shift.remainingTime && parseFloat(shift.remainingTime) < 0
                                ? `${Math.abs(parseFloat(shift.remainingTime)).toFixed(1)} hours ago`
                                : 'Expired'}
                            </td>
                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                              {isAuthenticated && (
                                <>
                                  <button 
                                    className="text-primary-600 hover:text-primary-900 mr-4"
                                    onClick={() => handleResetShift(shift.id || shift._id)}
                                  >
                                    Reset
                                  </button>
                                  <button 
                                    className="text-gray-600 hover:text-gray-900"
                                    onClick={() => handleArchiveShift(shift.id || shift._id)}
                                  >
                                    Archive
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <i className="fas fa-exclamation-triangle text-gray-400 text-6xl mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900">No expired shifts</h3>
              <p className="mt-1 text-sm text-gray-500">
                There are no expired shifts at the moment. Check back later or view active shifts.
              </p>
              <a 
                href="/departments" 
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                View Departments
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpiredShifts;
