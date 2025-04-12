import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch,
  faMapMarkerAlt,
  faCalendarPlus,
  faBuilding,
  faChevronRight,
  faFilter,
  faClock,
  faTimes,
  faMapMarkedAlt,
  faHourglassHalf
} from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Department() {
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState(['all']);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // New state for filters
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    shiftHours: '',
    location: '',
    noOfShifts: ''
  });
  
  // New state for location modal
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('');

  // Fetch departments and categories from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch departments
        const departmentsResponse = await axios.get('http://localhost:8000/departments');
        
        if (departmentsResponse.data.status === 'success') {
          const departmentsData = departmentsResponse.data.data.map(dept => ({
            id: dept._id,
            name: dept.name,
            category: dept.category,
            location: dept.address,
            image: dept.photo || '/api/placeholder/200/200',
            // New fields
            shiftHours: dept.shiftHours || '',
            noOfShifts: dept.noOfShifts || '',
            shiftStartTime: dept.shiftStartTime || '',
            shiftEndTime: dept.shiftEndTime || '',
            locationEmbed: dept.locationEmbed || '',
            shiftArea: dept.shiftArea || '',
            amountOfShift: dept.amountOfShift || '',
            remainingTime: dept.remainingTime || '',
            maxEnroll: dept.maxEnroll || ''
          }));
          
          setDepartments(departmentsData);
          setFilteredDepartments(departmentsData);
        }
        
        // Fetch categories
        const categoriesResponse = await axios.get('http://localhost:8000/categories-with-count');
        
        if (categoriesResponse.data.status === 'success') {
          const categoryNames = ['all', ...categoriesResponse.data.data.map(cat => cat.name)];
          setCategories(categoryNames);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to fetch data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Filter departments by category
  const filterCategory = (category) => {
    setActiveCategory(category);
    applyFilters(category, searchQuery, filters);
  };

  // Filter departments by search query
  const handleSearch = (event) => {
    const query = event.target.value;
    setSearchQuery(query);
    applyFilters(activeCategory, query, filters);
  };
  
  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const updatedFilters = { ...filters, [name]: value };
    setFilters(updatedFilters);
    applyFilters(activeCategory, searchQuery, updatedFilters);
  };
  
  // Reset all filters
  const resetFilters = () => {
    setFilters({
      shiftHours: '',
      location: '',
      noOfShifts: ''
    });
    setSearchQuery('');
    setActiveCategory('all');
    setFilteredDepartments(departments);
  };

  // Apply both category and search filters
  const applyFilters = (category, query, filterOptions = filters) => {
    let filtered = departments;
    
    // Apply category filter
    if (category !== 'all') {
      filtered = filtered.filter((dept) => dept.category === category);
    }
    
    // Apply search filter
    if (query) {
      const lowerCaseQuery = query.toLowerCase();
      filtered = filtered.filter((dept) =>
        dept.name.toLowerCase().includes(lowerCaseQuery) ||
        dept.category.toLowerCase().includes(lowerCaseQuery) ||
        dept.location.toLowerCase().includes(lowerCaseQuery) ||
        (dept.shiftArea && dept.shiftArea.toLowerCase().includes(lowerCaseQuery))
      );
    }
    
    // Apply advanced filters
    if (filterOptions.shiftHours) {
      filtered = filtered.filter(dept => 
        dept.shiftHours && parseInt(dept.shiftHours) <= parseInt(filterOptions.shiftHours)
      );
    }
    
    if (filterOptions.location) {
      const locationQuery = filterOptions.location.toLowerCase();
      filtered = filtered.filter(dept => 
        (dept.location && dept.location.toLowerCase().includes(locationQuery)) ||
        (dept.shiftArea && dept.shiftArea.toLowerCase().includes(locationQuery))
      );
    }
    
    if (filterOptions.noOfShifts) {
      filtered = filtered.filter(dept => 
        dept.noOfShifts && parseInt(dept.noOfShifts) >= parseInt(filterOptions.noOfShifts)
      );
    }
    
    setFilteredDepartments(filtered);
  };
  
  // Open location modal
  const openLocationModal = (locationEmbed) => {
    setSelectedLocation(locationEmbed);
    setShowLocationModal(true);
  };
  
  // Close location modal
  const closeLocationModal = () => {
    setShowLocationModal(false);
    setSelectedLocation('');
  };
  
  // Format time for display (12-hour format)
  const formatTime = (timeString) => {
    if (!timeString) return '';
    
    try {
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${minutes} ${ampm}`;
    } catch (e) {
      return timeString;
    }
  };
  
  // Component for each department card
  const DepartmentCard = ({ department }) => (
    <div style={styles.departmentCard} data-category={department.category}>
      <div style={styles.cardImageContainer}>
        <img src={department.image} alt={department.name} style={styles.cardImage} />
        <div style={styles.categoryBadge}>{department.category}</div>
        
        {/* Shift Hours Badge */}
        {department.shiftHours && (
          <div style={styles.hoursBadge}>
            <FontAwesomeIcon icon={faClock} style={styles.hoursIcon} /> 
            {department.shiftHours}h
          </div>
        )}
      </div>
      <div style={styles.departmentContent}>
        <h3 style={styles.departmentTitle}>{department.name}</h3>
        
        {/* Area and Location */}
        <div style={styles.metaRow}>
          <p style={styles.departmentLocation}>
            <FontAwesomeIcon icon={faMapMarkerAlt} style={styles.locationIcon} /> 
            {department.shiftArea || department.location}
          </p>
          
          {/* Location Map Button - Only show if locationEmbed exists */}
          {department.locationEmbed && (
            <button 
              style={styles.mapButton}
              onClick={() => openLocationModal(department.locationEmbed)}
              aria-label="View Location Map"
            >
              <FontAwesomeIcon icon={faMapMarkedAlt} />
            </button>
          )}
        </div>
        
        {/* Shift Time Info */}
        {(department.shiftStartTime && department.shiftEndTime) && (
          <div style={styles.timeInfo}>
            <div style={styles.timeLabel}>
              <FontAwesomeIcon icon={faClock} style={styles.timeIcon} /> Shift Time:
            </div>
            <div style={styles.timeValue}>
              {formatTime(department.shiftStartTime)} - {formatTime(department.shiftEndTime)}
            </div>
          </div>
        )}
        
        {/* Remaining Time Counter */}
        {department.remainingTime && (
          <div style={styles.remainingTime}>
            <FontAwesomeIcon icon={faHourglassHalf} style={styles.timeIcon} />
            <span>
              {parseFloat(department.remainingTime) > 0 
                ? `Expires in: ${department.remainingTime}h` 
                : 'Expired'}
            </span>
          </div>
        )}
        
        {/* Price and Booking Button */}
        <div style={styles.bookingRow}>
          <div style={styles.priceTag}>
            ${department.amountOfShift}
          </div>
          <Link to={`/Recharge/${department.id}`} style={styles.linkStyle}>
            <button style={styles.bookButton}>
              <FontAwesomeIcon icon={faCalendarPlus} style={styles.buttonIcon} /> Book Shift
            </button>
          </Link>
        </div>
      </div>
    </div>
  );

  // Loading component
  const LoadingState = () => (
    <div style={styles.loadingContainer}>
      <div style={styles.loadingSpinner}></div>
      <p style={styles.loadingText}>Loading departments...</p>
    </div>
  );

  // Error component
  const ErrorState = () => (
    <div style={styles.errorContainer}>
      <p style={styles.errorText}>{error}</p>
      <button 
        style={styles.resetButton} 
        onClick={() => window.location.reload()}
      >
        Try Again
      </button>
    </div>
  );
  
  // Location Modal Component
  const LocationModal = () => (
    <div style={styles.modalOverlay} onClick={closeLocationModal}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>Location Map</h3>
          <button style={styles.closeButton} onClick={closeLocationModal}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
        <div style={styles.mapContainer}>
          <div 
            dangerouslySetInnerHTML={{ __html: selectedLocation }} 
            style={styles.mapEmbed}
          />
        </div>
      </div>
    </div>
  );
  
  // Filter Panel Component
  const FilterPanel = () => (
    <div style={showFilters ? styles.filterPanel : styles.filterPanelHidden}>
      <div style={styles.filterHeader}>
        <h3 style={styles.filterTitle}>Advanced Filters</h3>
        <button style={styles.closeFilterButton} onClick={() => setShowFilters(false)}>
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>
      
      <div style={styles.filterForm}>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>
            Max Shift Hours:
            <input
              type="range"
              name="shiftHours"
              min="1"
              max="18"
              value={filters.shiftHours || '18'}
              onChange={handleFilterChange}
              style={styles.rangeInput}
            />
            <span style={styles.rangeValue}>{filters.shiftHours || '18'} hours</span>
          </label>
        </div>
        
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>
            Location:
            <input
              type="text"
              name="location"
              placeholder="Filter by location or area..."
              value={filters.location}
              onChange={handleFilterChange}
              style={styles.filterInput}
            />
          </label>
        </div>
        
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>
            Minimum Number of Shifts:
            <input
              type="number"
              name="noOfShifts"
              placeholder="Minimum number of shifts"
              min="1"
              value={filters.noOfShifts}
              onChange={handleFilterChange}
              style={styles.filterInput}
            />
          </label>
        </div>
        
        <div style={styles.filterActions}>
          <button 
            style={styles.resetFiltersButton} 
            onClick={resetFilters}
          >
            Reset All Filters
          </button>
          <button 
            style={styles.applyFiltersButton} 
            onClick={() => {
              applyFilters(activeCategory, searchQuery, filters);
              setShowFilters(false);
            }}
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Department Section Header */}
      <div style={{...styles.sectionHeader, ...styles.departmentsHeader}}>
        <h2 style={styles.sectionTitle}>
          <FontAwesomeIcon icon={faBuilding} style={styles.sectionIcon} /> Available Departments
        </h2>
        <div style={styles.statsBadge}>
          {filteredDepartments.length} departments found
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div style={styles.searchFilterContainer}>
        <div style={styles.searchContainer}>
          <FontAwesomeIcon icon={faSearch} style={styles.searchIcon} />
          <input
            type="text"
            style={styles.searchInput}
            placeholder="Search departments by name, category, or location..."
            onChange={handleSearch}
            value={searchQuery}
            disabled={loading || error}
          />
        </div>
        <button 
          style={styles.filterButton}
          onClick={() => setShowFilters(!showFilters)}
          disabled={loading || error}
        >
          <FontAwesomeIcon icon={faFilter} style={styles.filterButtonIcon} />
          Filter
        </button>
      </div>
      
      {/* Filter Panel (slides in when active) */}
      <FilterPanel />

      {/* Filter Buttons */}
      <div style={styles.filterContainer}>
        {categories.map((category) => (
          <button
            key={category}
            style={{
              ...styles.categoryButton,
              backgroundColor: activeCategory === category ? '#4a6cf7' : '#f3f4f6',
              color: activeCategory === category ? '#ffffff' : '#4b5563'
            }}
            onClick={() => filterCategory(category)}
            disabled={loading || error}
          >
            {category === 'all' ? 'All Departments' : category}
          </button>
        ))}
      </div>

      {/* Content States (Loading, Error, or Department Cards) */}
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState />
      ) : filteredDepartments.length > 0 ? (
        <div style={styles.departmentGrid}>
          {filteredDepartments.map((department) => (
            <DepartmentCard key={department.id} department={department} />
          ))}
        </div>
      ) : (
        <div style={styles.noResults}>
          <FontAwesomeIcon icon={faSearch} size="3x" style={styles.noResultsIcon} />
          <h3 style={styles.noResultsTitle}>No departments found</h3>
          <p style={styles.noResultsText}>No departments match your search criteria. Try adjusting your filters.</p>
          <button 
            style={styles.resetButton} 
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>
      )}
      
      {/* Location Modal (conditionally rendered) */}
      {showLocationModal && <LocationModal />}
    </>
  );
}

// Internal CSS styles object
const styles = {
  // Section header
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  
  departmentsHeader: {
    marginTop: '30px'
  },
  
  sectionTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 600,
    color: '#1f2937',
    display: 'flex',
    alignItems: 'center'
  },
  
  sectionIcon: {
    marginRight: '10px',
    color: '#4a6cf7'
  },
  
  statsBadge: {
    display: 'inline-block',
    padding: '6px 12px',
    backgroundColor: '#e5e7eb',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#4b5563'
  },
  
  // Search and filter container
  searchFilterContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  },
  
  // Search
  searchContainer: {
    position: 'relative',
    flex: 1
  },
  
  searchIcon: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#9ca3af'
  },
  
  searchInput: {
    width: '100%',
    padding: '14px 20px 14px 45px',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: '#ffffff',
    outline: 'none',
    transition: 'border-color 0.3s ease',
    color: '#1f2937'
  },
  
  // Filter button
  filterButton: {
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    backgroundColor: '#4a6cf7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.3s ease'
  },
  
  filterButtonIcon: {
    marginRight: '8px'
  },
  
  // Filter panel
  filterPanel: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    transition: 'max-height 0.3s ease, opacity 0.3s ease, transform 0.3s ease',
    maxHeight: '1000px',
    opacity: 1,
    transform: 'translateY(0)'
  },
  
  filterPanelHidden: {
    maxHeight: '0',
    opacity: 0,
    padding: 0,
    margin: 0,
    overflow: 'hidden',
    transform: 'translateY(-20px)',
    transition: 'max-height 0.3s ease, opacity 0.3s ease, transform 0.3s ease, padding 0.3s ease, margin 0.3s ease'
  },
  
  filterHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  
  filterTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 600,
    color: '#1f2937'
  },
  
  closeFilterButton: {
    background: 'none',
    border: 'none',
    fontSize: '16px',
    color: '#6b7280',
    cursor: 'pointer'
  },
  
  filterForm: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px'
  },
  
  filterGroup: {
    marginBottom: '10px'
  },
  
  filterLabel: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#4b5563',
    marginBottom: '8px'
  },
  
  filterInput: {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    fontSize: '14px'
  },
  
  rangeInput: {
    width: '100%',
    margin: '10px 0'
  },
  
  rangeValue: {
    display: 'block',
    textAlign: 'right',
    fontSize: '14px',
    color: '#4a6cf7',
    fontWeight: 500
  },
  
  filterActions: {
    gridColumn: '1 / -1',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '10px'
  },
  
  resetFiltersButton: {
    padding: '8px 16px',
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  
  applyFiltersButton: {
    padding: '8px 16px',
    backgroundColor: '#4a6cf7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  
  // Filter category buttons
  filterContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '20px'
  },
  
  categoryButton: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textTransform: 'capitalize'
  },
  
  // Department grid
  departmentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '20px'
  },
  
  // Department card
  departmentCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
    }
  },
  
  cardImageContainer: {
    position: 'relative',
    height: '180px',
    overflow: 'hidden'
  },
  
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  
  categoryBadge: {
    position: 'absolute',
    bottom: '10px',
    right: '10px',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    color: '#ffffff',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 500
  },
  
  hoursBadge: {
    position: 'absolute', 
    top: '10px', 
    right: '10px',
    backgroundColor: 'rgba(74, 108, 247, 0.9)',
    color: '#ffffff',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  
  hoursIcon: {
    fontSize: '10px'
  },
  
  departmentContent: {
    padding: '20px'
  },
  
  departmentTitle: {
    margin: '0 0 10px 0',
    fontSize: '18px',
    fontWeight: 600,
    color: '#1f2937'
  },
  
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  
  departmentLocation: {
    display: 'flex',
    alignItems: 'center',
    margin: 0,
    fontSize: '14px',
    color: '#6b7280',
    flex: 1
  },
  
  locationIcon: {
    marginRight: '8px',
    color: '#4a6cf7'
  },
  
  mapButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    backgroundColor: '#f3f4f6',
    color: '#4a6cf7',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease'
  },
  
  timeInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    marginBottom: '15px',
    backgroundColor: '#f9fafb',
    padding: '10px',
    borderRadius: '8px'
  },
  
  timeLabel: {
    fontSize: '13px',
    color: '#6b7280',
    display: 'flex',
    alignItems: 'center',
    gap: '5px'
  },
  
  timeIcon: {
    fontSize: '12px',
    color: '#4a6cf7'
  },
  
  timeValue: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#1f2937'
  },
  
  remainingTime: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: '#ef4444',
    marginBottom: '15px',
    fontWeight: 500
  },
  
  bookingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px'
  },
  
  priceTag: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1f2937'
  },
  
  linkStyle: {
    textDecoration: 'none',
    flex: 1
  },
  
  bookButton: {
    width: '50%',
    padding: '12px',
    backgroundColor: '#4a6cf7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.3s ease'
  },
  
  buttonIcon: {
    marginRight: '8px'
  },
  
  // Location Modal
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '800px',
    maxHeight: '90vh',
    overflow: 'hidden',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
  },
  
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 20px',
    borderBottom: '1px solid #e5e7eb'
  },
  
  modalTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 600,
    color: '#1f2937'
  },
  
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    color: '#6b7280',
    cursor: 'pointer'
  },
  
  mapContainer: {
    width: '100%',
    height: '500px',
    maxHeight: 'calc(90vh - 70px)'
  },
  
  mapEmbed: {
    width: '100%',
    height: '100%',
    border: 'none'
  },
  
  // No results
  noResults: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)'
  },
  
  noResultsIcon: {
    color: '#d1d5db',
    marginBottom: '20px'
  },
  
  noResultsTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1f2937',
    margin: '0 0 10px 0'
  },
  
  noResultsText: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 20px 0'
  },
  
  resetButton: {
    padding: '10px 20px',
    backgroundColor: '#4a6cf7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
   
    transition: 'background-color 0.3s ease'
  },
  
  // Loading state
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)'
  },
  
  loadingSpinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #4a6cf7',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '20px'
  },
  
  loadingText: {
    fontSize: '16px',
    color: '#6b7280'
  },
  
  // Error state
  errorContainer: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)'
  },
  
  errorText: {
    fontSize: '16px',
    color: '#ef4444',
    marginBottom: '20px'
  },
  
  '@keyframes spin': {
    '0%': { transform: 'rotate(0deg)' },
    '100%': { transform: 'rotate(360deg)' }
  }
};

export default Department;