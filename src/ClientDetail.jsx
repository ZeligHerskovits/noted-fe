import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, PlusIcon, PencilIcon, TrashIcon, EllipsisVerticalIcon, PhoneIcon, EnvelopeIcon, MapPinIcon, CalendarIcon, UserIcon, XMarkIcon, ChevronRightIcon, ChevronLeftIcon, ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { environment } from './environment';
import { useAuth } from './App';
import { renderFieldValue, formatFieldName } from './utils';

// Helper to get token from localStorage
function getToken() {
  return localStorage.getItem("token");
}

const ClientDetail = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sessions state
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [sessionsError, setSessionsError] = useState('');
  
  // Tab management
  const [activeTab, setActiveTab] = useState('');
  const [sessionTabs, setSessionTabs] = useState([]);
  
  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingSession, setSavingSession] = useState(false);
  const [editError, setEditError] = useState('');
  
  // Delete confirmation state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [deletingSession, setDeletingSession] = useState(false);
  

  
  // Success/Error messages
  const [sessionSuccess, setSessionSuccess] = useState('');
  const [sessionError, setSessionError] = useState('');
  
  // New Session Modal state
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [sessionForm, setSessionForm] = useState({
    is_no_show: false,
    no_show_action: '',
    staff_providing_service: '',
    program_name: '',
    location_where_session_took_place: '',
    service_facility_address: '',
    delivered_off_site: false,
    client: '',
    appt_date: '',
    duration: ''
  });
  
  // Session creation state
  const [creatingSession, setCreatingSession] = useState(false);
  
  // EMR types and clients for dropdowns
  const [emrTypes, setEmrTypes] = useState([]);
  const [loadingEmrTypes, setLoadingEmrTypes] = useState(false);
  const [emrTypesError, setEmrTypesError] = useState('');
  
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [clientsError, setClientsError] = useState('');

  // EMR Type Results for dynamic field generation
  const [emrTypeResults, setEmrTypeResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [resultsError, setResultsError] = useState('');

  // Fields to Display feature state (separate from main Sessions)
  const [showFieldsModal, setShowFieldsModal] = useState(false);
  const [availableFields, setAvailableFields] = useState([]);
  const [visibleFields, setVisibleFields] = useState([]);
  const [selectedAvailableField, setSelectedAvailableField] = useState(null);
  const [selectedVisibleField, setSelectedVisibleField] = useState(null);
  const [clientFieldDisplayConfig, setClientFieldDisplayConfig] = useState({});

  // Helper function to get token
  function getToken() {
    return localStorage.getItem("token");
  }

  useEffect(() => {
    console.log('ClientDetail useEffect triggered, clientId:', clientId);
    fetchClient();
    fetchClientSessions();
    fetchEmrTypes();
    fetchClients();
    fetchEmrTypeResults();
  }, [clientId]);

  // Load client field display configuration from localStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem('clientFieldDisplayConfig');
    if (savedConfig) {
      try {
        setClientFieldDisplayConfig(JSON.parse(savedConfig));
      } catch (error) {
        console.error('Error parsing client field display config:', error);
      }
    }
  }, []);

  // Auto-hide success message after 2 seconds
  useEffect(() => {
    if (sessionSuccess) {
      const timer = setTimeout(() => {
        setSessionSuccess('');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [sessionSuccess]);

  const fetchClient = async () => {
    console.log('fetchClient called, clientId:', clientId);
    console.log('API URL:', `${environment.apiUrl}/Clients/${clientId}`);
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${environment.apiUrl}/api/Clients/${clientId}`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      console.log('API response status:', res.status);
      const data = await res.json();
      console.log('API response data:', data);
      if (!res.ok) throw new Error('Failed to fetch client');
      setClient(data);
    } catch (err) {
      console.error('Error fetching client:', err);
      setError('Could not load client data from the server.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch sessions for this specific client
  const fetchClientSessions = async () => {
    setLoadingSessions(true);
    setSessionsError('');
    try {
      const response = await fetch(`${environment.apiUrl}/sessions?client_id=${clientId}`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Client sessions fetched:', data);
        setSessions(data);
        
        // Create tabs based on unique EMR types
        const emrNames = data.map(session => safeString(session.emr_name)).filter(type => type !== 'Unknown Type');
        const uniqueTypes = emrNames.filter((type, index, self) => 
          self.findIndex(t => t.toLowerCase().trim() === type.toLowerCase().trim()) === index
        );
        console.log('Unique session types for tabs:', uniqueTypes);
        setSessionTabs(uniqueTypes);
        
        // Set first tab as active if no active tab
        if (uniqueTypes.length > 0 && !activeTab) {
          setActiveTab(uniqueTypes[0]);
        }
      } else {
        setSessionsError('Failed to fetch sessions');
      }
    } catch (err) {
      console.error('Network error fetching client sessions:', err);
      setSessionsError('Network error');
    } finally {
      setLoadingSessions(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getInitials = (firstName, lastName) => {
    return `${(firstName?.[0] || '').toUpperCase()}${(lastName?.[0] || '').toUpperCase()}`;
  };

  // Safe string helper for tab names
  const safeString = (value) => {
    if (typeof value === 'string') return value;
    if (typeof value === 'object' && value !== null) {
      console.warn('Tab name is an object:', value);
      return 'Unknown Type';
    }
    return 'Unknown Type';
  };

  // Safe render helper function
  const safeRender = (value, fallback = '') => {
    if (value === null || value === undefined) return fallback;
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'object') {
      console.warn('Attempted to render object:', value);
      if (value.msg) return value.msg;
      if (value.message) return value.message;
      if (value.error) return value.error;
      return fallback;
    }
    return fallback;
  };

  // Helper function to render field based on type
  const renderFieldByType = (fieldName, fieldValue, fieldType, onChangeHandler = null) => {
    // Use provided onChangeHandler or default to setEditForm
    const handleChange = onChangeHandler || ((e) => setEditForm(prev => ({ ...prev, [fieldName]: e.target.value })));
    const handleCheckboxChange = onChangeHandler || ((e) => setEditForm(prev => ({ ...prev, [fieldName]: e.target.checked })));
    
    switch(fieldType) {
      case 'date':
        return (
          <input
            type="date"
            value={fieldValue || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        );
      case 'datetime':
        return (
          <input
            type="datetime-local"
            value={fieldValue || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        );
      case 'boolean':
        const booleanValue = typeof fieldValue === 'string' 
          ? fieldValue.toLowerCase() === 'true'
          : Boolean(fieldValue);
        return (
          <input
            type="checkbox"
            id={`field_${fieldName}`}
            checked={booleanValue}
            onChange={handleCheckboxChange}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
        );
      case 'textarea':
        return (
          <textarea
            value={fieldValue || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="2"
            placeholder={`Enter ${fieldName.toLowerCase()}`}
          />
        );
      case 'text':
      default:
        return (
          <input
            type="text"
            value={fieldValue || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={`Enter ${fieldName.toLowerCase()}`}
          />
        );
    }
  };

  // Get sessions for a specific type
  const getSessionsByType = (typeName) => {
    return sessions.filter(session => session.emr_name === typeName);
  };

  // Fields to Display functionality for Client Sessions
  const openFieldsModal = () => {
    if (!activeTab) return;
    
    // Get the EMR type ID for the active tab
    const activeEmrType = emrTypes.find(type => type.name === activeTab);
    if (!activeEmrType) {
      console.warn('EMR type not found for active tab:', activeTab);
      return;
    }
    
    // Get all available fields for this EMR type
    const allFields = [];
    if (emrTypeResults && Array.isArray(emrTypeResults)) {
      const confirmedFields = emrTypeResults.filter(result => 
        result.emr_type_id === activeEmrType.id && result.status === "confirmed"
      );
      allFields.push(...confirmedFields.map(result => result.key));
    }
    
    // Add common fields that are always available
    const commonFields = ['Type', 'Client', 'Instructions', 'Created At'];
    allFields.push(...commonFields);
    
    // Get current visible fields from config or use defaults
    const currentConfig = clientFieldDisplayConfig[activeTab] || ['Type', 'Client', 'Instructions', 'Created At'];
    
    // Set available fields (all fields minus visible fields)
    const available = allFields.filter(field => !currentConfig.includes(field));
    
    console.log('=== CLIENT FIELDS MODAL DEBUG ===');
    console.log('Active tab:', activeTab);
    console.log('Active EMR type:', activeEmrType);
    console.log('All fields:', allFields);
    console.log('Current config:', currentConfig);
    console.log('Available fields:', available);
    console.log('================================');
    
    setAvailableFields(available);
    setVisibleFields(currentConfig);
    setSelectedAvailableField(null);
    setSelectedVisibleField(null);
    setShowFieldsModal(true);
  };

  const moveFieldToVisible = () => {
    if (!selectedAvailableField) return;
    
    setVisibleFields(prev => [...prev, selectedAvailableField]);
    setAvailableFields(prev => prev.filter(field => field !== selectedAvailableField));
    setSelectedAvailableField(null);
  };

  const moveFieldToAvailable = () => {
    if (!selectedVisibleField) return;
    
    setAvailableFields(prev => [...prev, selectedVisibleField]);
    setVisibleFields(prev => prev.filter(field => field !== selectedVisibleField));
    setSelectedVisibleField(null);
  };

  const moveFieldUp = () => {
    if (!selectedVisibleField) return;
    
    const currentIndex = visibleFields.indexOf(selectedVisibleField);
    if (currentIndex <= 0) return;
    
    const newVisibleFields = [...visibleFields];
    [newVisibleFields[currentIndex], newVisibleFields[currentIndex - 1]] = 
    [newVisibleFields[currentIndex - 1], newVisibleFields[currentIndex]];
    
    setVisibleFields(newVisibleFields);
  };

  const moveFieldDown = () => {
    if (!selectedVisibleField) return;
    
    const currentIndex = visibleFields.indexOf(selectedVisibleField);
    if (currentIndex >= visibleFields.length - 1) return;
    
    const newVisibleFields = [...visibleFields];
    [newVisibleFields[currentIndex], newVisibleFields[currentIndex + 1]] = 
    [newVisibleFields[currentIndex + 1], newVisibleFields[currentIndex]];
    
    setVisibleFields(newVisibleFields);
  };

  const saveFieldDisplayConfig = () => {
    const newConfig = {
      ...clientFieldDisplayConfig,
      [activeTab]: visibleFields
    };
    setClientFieldDisplayConfig(newConfig);
    
    // Save to localStorage with separate key for client sessions
    localStorage.setItem('clientFieldDisplayConfig', JSON.stringify(newConfig));
    
    setShowFieldsModal(false);
  };

  const getVisibleFieldsForCurrentTab = () => {
    return clientFieldDisplayConfig[activeTab] || ['Type', 'Client', 'Instructions', 'Created At'];
  };

  const renderFieldValueForTable = (session, fieldName) => {
    const value = renderFieldValue(session, fieldName, formatDate);
    
    switch (fieldName) {
      case 'Type':
        return (
          <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-md text-xs font-semibold">
            {safeRender(value)}
          </span>
        );
      default:
        return safeRender(value);
    }
  };

  // Handle Edit Session
  const handleEditSession = (session) => {
    console.log('=== EDIT SESSION DEBUG (ClientDetail) ===');
    console.log('Session data received:', session);
    console.log('session.client_id_name:', session.client_id_name);
    console.log('session.client field:', session.client);
    console.log('All session keys:', Object.keys(session));
    console.log('All session values:', Object.entries(session));
    setEditingSession(session);
    setEditError('');
    
    // Pre-fill the edit form with current session data
    const editFormData = {
      instructions: session.manual_instructions || ''
    };
    
    // Get all available fields for this EMR type from emrTypeResults
    const availableFields = [];
    if (emrTypeResults && Array.isArray(emrTypeResults)) {
      const confirmedFields = emrTypeResults.filter(result => 
        result.emr_type_id === session.emr_type_id && result.status === "confirmed"
      );
      // Get unique field names to avoid duplicates (case-insensitive)
      const fieldNames = confirmedFields.map(result => result.key);
      const uniqueFieldNames = fieldNames.filter((fieldName, index, self) => 
        self.findIndex(f => f.toLowerCase() === fieldName.toLowerCase()) === index
      );
      availableFields.push(...uniqueFieldNames);
    }
    
    console.log('Available fields for this EMR type:', availableFields);
    
    // Add all available fields for this EMR type, with existing values or empty strings
    availableFields.forEach(fieldName => {
      // Try different possible field name variations
      const variations = [
        fieldName, // Original field name (e.g., "appt date")
        fieldName.replace(/\s+/g, '_'), // Replace spaces with underscores (e.g., "appt_date")
        fieldName.replace(/\s+/g, ''), // Remove spaces (e.g., "apptdate")
        fieldName.toLowerCase().replace(/\s+/g, '_'), // Lowercase with underscores (e.g., "appt_date")
        fieldName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(''), // PascalCase (e.g., "ApptDate")
        fieldName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('_'), // PascalCase with underscores (e.g., "Appt_Date")
        // Additional variations for common field name patterns
        fieldName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, ''), // Clean snake_case
        fieldName.replace(/\s+/g, '_').toLowerCase(), // Simple space to underscore conversion
      ];
      
      console.log(`Trying variations for field "${fieldName}":`, variations);
      
      // Find which variation exists in the session data
      let foundValue = null;
      for (const variation of variations) {
        console.log(`Checking variation "${variation}" for field "${fieldName}"`);
        console.log(`session.hasOwnProperty("${variation}"):`, session.hasOwnProperty(variation));
        console.log(`session["${variation}"]:`, session[variation]);
        
        if (session.hasOwnProperty(variation) && session[variation] !== null && session[variation] !== undefined) {
          foundValue = session[variation];
          console.log(`Found field "${fieldName}" as "${variation}" with value: "${foundValue}"`);
          break;
        }
      }
      
      // If not found with variations, try case-insensitive search through all session keys
      if (foundValue === null) {
        console.log(`Trying case-insensitive search for field "${fieldName}"`);
        const sessionKeys = Object.keys(session);
        for (const key of sessionKeys) {
          const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
          const normalizedFieldName = fieldName.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (normalizedKey === normalizedFieldName) {
            foundValue = session[key];
            console.log(`Found field "${fieldName}" as "${key}" (case-insensitive match) with value: "${foundValue}"`);
            break;
          }
        }
      }
      
      if (foundValue === null) {
        console.log(`Field "${fieldName}" not found in session data with any variation`);
      }
      
      // Get field type to set appropriate default value
      const fieldType = emrTypeResults.find(result => 
        result.emr_type_id === session.emr_type_id && 
        result.status === "confirmed" && 
        result.key === fieldName
      )?.type || 'text';
      
      // Set appropriate default value based on field type
      switch(fieldType) {
        case 'date':
          editFormData[fieldName] = foundValue || null;  // null for empty date
          break;
        case 'datetime':
          editFormData[fieldName] = foundValue || null;  // null for empty datetime
          break;
        case 'boolean':
          editFormData[fieldName] = foundValue !== null && foundValue !== undefined ? foundValue : false;  // false for empty boolean
          break;
        case 'text':
        case 'textarea':
        default:
          editFormData[fieldName] = foundValue || '';  // empty string for empty text
          break;
      }
    });
    
    console.log('Edit form data being set:', editFormData);
    console.log('All fields in edit form:', Object.keys(editFormData));
    setEditForm(editFormData);
    setShowEditModal(true);
  };

  // Handle View Session Details
  const handleViewSessionDetails = (session) => {
    navigate(`/sessions/${session.id}`, {
      state: {
        from: `/Clients/${clientId}`,
        clientId: clientId
      }
    });
  };

  // Handle Save Session Changes
  const handleSaveSessionChanges = async () => {
    if (!editingSession) return;
    
    setSavingSession(true);
    setEditError('');
    
    try {
      const updateData = {};
      
      // Add manual_instructions field (common for all types)
      updateData.manual_instructions = editForm.instructions || '';
      
      // Get field types from emrTypeResults
      const fieldTypes = {};
      if (emrTypeResults && Array.isArray(emrTypeResults)) {
        const confirmedFields = emrTypeResults.filter(result => 
          result.emr_type_id === editingSession.emr_type_id && result.status === "confirmed"
        );
        confirmedFields.forEach(field => {
          fieldTypes[field.key] = field.type;
        });
      }
      
      // Add all dynamic fields from the edit form with proper type handling
      // Only send the original field names from emrTypeResults (UI display names)
      Object.keys(editForm).forEach(fieldName => {
        // Skip instructions field as it's handled separately above
        if (fieldName === 'instructions') return;
        
        const fieldType = fieldTypes[fieldName] || 'text';
        const fieldValue = editForm[fieldName];
        
        // Handle different field types according to backend requirements
        switch(fieldType) {
          case 'text':
            updateData[fieldName] = fieldValue || '';  // Empty string for empty text
            break;
          case 'date':
            if (fieldValue) {
              // Convert date string to ISO date format (YYYY-MM-DD)
              const date = new Date(fieldValue);
              updateData[fieldName] = date.toISOString().split('T')[0];
            } else {
              updateData[fieldName] = null;  // null for empty date
            }
            break;
          case 'datetime':
            if (fieldValue) {
              // Convert datetime-local string to timestamp without timezone
              const date = new Date(fieldValue);
              updateData[fieldName] = date.toISOString().replace('Z', '');
            } else {
              updateData[fieldName] = null;  // null for empty date
            }
            break;
          case 'boolean':
            updateData[fieldName] = fieldValue ? 'true' : 'false';  // true/false for boolean
            break;
          case 'textarea':
            updateData[fieldName] = fieldValue || '';  // Empty string for empty textarea
            break;
          default:
            updateData[fieldName] = fieldValue || '';
        }
      });

      console.log('Updating session with data:', updateData);
      console.log('Original session client_id_name:', editingSession.client_id_name);
      console.log('Original session client field:', editingSession.client);
      console.log('Edit form client field:', editForm.client);
      
      const response = await fetch(`${environment.apiUrl}/sessions/${editingSession.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedSession = await response.json();
        console.log('Session updated successfully:', updatedSession);
        console.log('Updated session client_id_name:', updatedSession.client_id_name);
        console.log('Updated session client field:', updatedSession.client);
        
        // Refresh the sessions list to get the updated data
        await fetchClientSessions();
        
        // Close modal and show success
        setShowEditModal(false);
        setEditingSession(null);
        setEditForm({});
        setSessionSuccess('Session updated successfully!');
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to update session:', errorData);
        setEditError(errorData.detail || 'Failed to update session');
      }
    } catch (err) {
      console.error('Network error updating session:', err);
      setEditError('Network error updating session');
    } finally {
      setSavingSession(false);
    }
  };

  // Handle Delete Session
  const handleDeleteSession = (session) => {
    setSessionToDelete(session);
    setShowDeleteModal(true);
  };

  // Confirm Delete Session
  const confirmDeleteSession = async () => {
    if (!sessionToDelete) return;
    
    setDeletingSession(true);
    try {
      const response = await fetch(`${environment.apiUrl}/sessions/${sessionToDelete.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (response.ok) {
        setSessionSuccess('Session deleted successfully!');
        setShowDeleteModal(false);
        setSessionToDelete(null);
        // Refresh the sessions list
        await fetchClientSessions();
      } else {
        setSessionError('Failed to delete session');
      }
    } catch (err) {
      setSessionError('Network error deleting session');
    } finally {
      setDeletingSession(false);
    }
  };

  // Fetch EMR Types
  const fetchEmrTypes = async () => {
    setLoadingEmrTypes(true);
    setEmrTypesError('');
    try {
      const response = await fetch(`${environment.apiUrl}/emr-types/`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('EMR Types fetched:', data);
        setEmrTypes(data);
      } else {
        setEmrTypesError('Failed to fetch EMR types');
      }
    } catch (err) {
      setEmrTypesError('Network error');
    } finally {
      setLoadingEmrTypes(false);
    }
  };

  // Fetch EMR Type Results for dynamic field generation
  const fetchEmrTypeResults = async () => {
    setLoadingResults(true);
    setResultsError('');
    try {
      const response = await fetch(`${environment.apiUrl}/results`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setEmrTypeResults(data);
      } else {
        setResultsError('Failed to fetch EMR type results');
      }
    } catch (err) {
      setResultsError('Network error');
    } finally {
      setLoadingResults(false);
    }
  };

  // Fetch Clients
  const fetchClients = async () => {
    setLoadingClients(true);
    setClientsError('');
    try {
      const response = await fetch(`${environment.apiUrl}/api/Clients`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Clients fetched:', data);
        setClients(data);
      } else {
        setClientsError('Failed to fetch clients');
      }
    } catch (err) {
      setClientsError('Network error');
    } finally {
      setLoadingClients(false);
    }
  };

  // Handle New Session Modal
  const handleNewSessionClick = () => {
    setSelectedClient(clientId); // Pre-fill with current client
    setSelectedType('');
    setSessionForm({
      is_no_show: false,
      no_show_action: '',
      staff_providing_service: '',
      program_name: '',
      location_where_session_took_place: '',
      service_facility_address: '',
      delivered_off_site: false,
      client: '',
      appt_date: '',
      duration: ''
    });
    setShowNewSessionModal(true);
  };

  // Handle Type Change
  const handleTypeChange = (emrTypeId) => {
    console.log('Type changed to:', emrTypeId);
    setSelectedType(emrTypeId);
    // Reset form when type changes
    setSessionForm({
      is_no_show: false,
      no_show_action: '',
      staff_providing_service: '',
      program_name: '',
      location_where_session_took_place: '',
      service_facility_address: '',
      delivered_off_site: false,
      client: '',
      appt_date: '',
      duration: ''
    });
  };

  // Handle Form Change
  const handleFormChange = (field, value) => {
    setSessionForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Check if selected type is YSL
  const isYSLType = () => {
    const selectedEmrType = emrTypes.find(type => type.id === selectedType);
    return selectedEmrType?.name === 'YSL';
  };

  // Check if selected type is Test Name
  const isTestType = () => {
    const selectedEmrType = emrTypes.find(type => type.id === selectedType);
     return selectedEmrType?.name === 'Test Name';
  };

  // Handle Create Session
  const handleCreateSession = async () => {
    // Validate required fields
    if (!selectedType || !selectedClient) {
      setSessionError('Please select both Type and Client before creating a session.');
      return;
    }

    setCreatingSession(true);
    setSessionError('');
    setSessionSuccess('');

    try {
      const sessionData = {
        emr_type_id: selectedType,
        client_id: selectedClient,
        manual_instructions: sessionForm.instructions || '',
      };

      // Only add YSL-specific fields if it's a YSL type
      if (isYSLType()) {
        console.log('Adding YSL fields to session data');
        const cleanedFormData = {
          is_no_show: Boolean(sessionForm.is_no_show),
          no_show_action: sessionForm.no_show_action || '',
          staff_providing_service: sessionForm.staff_providing_service || '',
          program_name: sessionForm.program_name || '',
          location_where_session_took_place: sessionForm.location_where_session_took_place || '',
          service_facility_address: sessionForm.service_facility_address || '',
          delivered_off_site: Boolean(sessionForm.delivered_off_site),
        };
        Object.assign(sessionData, cleanedFormData);
      }
      
      // Only add Test-specific fields if it's a Test type
      if (isTestType()) {
        console.log('Adding Test fields to session data');
        const cleanedFormData = {
          client: sessionForm.client || '',
          appt_date: sessionForm.appt_date ? new Date(sessionForm.appt_date).toISOString() : null,  // Convert to ISO datetime
          duration: sessionForm.duration || '',
          is_no_show: Boolean(sessionForm.is_no_show),
          no_show_action: sessionForm.no_show_action || '',
          staff_providing_service: sessionForm.staff_providing_service || '',
          program_name: sessionForm.program_name || '',
        };
        Object.assign(sessionData, cleanedFormData);
      }

      console.log('Creating session with data:', sessionData);
      
      const response = await fetch(`${environment.apiUrl}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(sessionData),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Session created successfully:', data);
        setSessionSuccess('Session created successfully!');
        setShowNewSessionModal(false);
        setSelectedType('');
        setSelectedClient('');
        setSessionForm({
          is_no_show: false,
          no_show_action: '',
          staff_providing_service: '',
          program_name: '',
          location_where_session_took_place: '',
          service_facility_address: '',
          delivered_off_site: false,
          client: '',
          appt_date: '',
          duration: ''
        });
        
        // Refresh sessions and update tabs
        await fetchClientSessions();
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to create session:', errorData);
        setSessionError(errorData.detail || 'Failed to create session');
      }
    } catch (err) {
      console.error('Network error creating session:', err);
      setSessionError('Network error creating session');
    } finally {
      setCreatingSession(false);
    }
  };

  // Check if form is valid
  const isFormValid = selectedType && selectedClient;

  if (loading) {
    return (
      <div className="w-full flex flex-col items-center justify-center">
        <div className="text-lg text-slate-700">Loading client data...</div>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="w-full flex flex-col items-center justify-center">
        <div className="text-lg text-red-600">{error || 'Client not found'}</div>
        <button
          onClick={() => navigate('/Clients')}
          className="mt-4 flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Clients
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/Clients')}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Clients
        </button>
      </div>

      {/* Client Information Card */}
      <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 border border-slate-200 rounded-xl p-6 mb-6 shadow-lg">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg">
            {getInitials(client.first_name, client.last_name)}
          </div>
          
          {/* Client Details */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-slate-900 mb-1">
              {client.first_name} {client.last_name}
            </h1>
            <p className="text-slate-500 text-base mb-4">Client Information</p>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="bg-white/70 backdrop-blur-sm rounded-lg p-5 border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-blue-600" />
                  Personal Information
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CalendarIcon className="w-6 h-6 text-black" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Date of Birth</p>
                      <p className="text-slate-500 font-normal">{formatDate(client.date_of_birth)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <PhoneIcon className="w-6 h-6 text-black" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Phone Number</p>
                      <p className="text-slate-500 font-normal">{client.phone || ''}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <EnvelopeIcon className="w-6 h-6 text-black" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Email Address</p>
                      <p className="text-slate-500 font-normal">{client.email || ''}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <MapPinIcon className="w-6 h-6 text-black" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Home Address</p>
                      <p className="text-slate-500 font-normal">{client.address || ''}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Collateral Information */}
              <div className="bg-white/70 backdrop-blur-sm rounded-lg p-5 border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-blue-600" />
                  Collateral Contact
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <UserIcon className="w-6 h-6 text-black" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">First Name</p>
                      <p className="text-slate-500 font-normal">{client.collateral_first_name || ''}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <UserIcon className="w-6 h-6 text-black" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Last Name</p>
                      <p className="text-slate-500 font-normal">{client.collateral_last_name || ''}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <EnvelopeIcon className="w-6 h-6 text-black" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Email</p>
                      <p className="text-slate-500 font-normal">{client.collateral_email || ''}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {sessionSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6 shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{sessionSuccess}</p>
            </div>
          </div>
        </div>
      )}
      {sessionError && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6 shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{sessionError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Sessions Section */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-700">Sessions</h2>
          <button
            onClick={handleNewSessionClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            New Session
          </button>
        </div>

        {/* Loading State */}
        {loadingSessions && (
          <div className="text-center py-8">
            <div className="text-lg text-slate-700">Loading sessions...</div>
          </div>
        )}

        {/* Error State */}
        {sessionsError && (
          <div className="text-center py-8">
            <div className="text-red-600 mb-4">Error loading sessions: {sessionsError}</div>
            <button
              onClick={fetchClientSessions}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Sessions Tabs */}
        {!loadingSessions && !sessionsError && sessionTabs.length > 0 && sessions && Array.isArray(sessions) ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Tab Navigation */}
            <div className="border-b border-slate-200 bg-slate-50">
              <div className="flex space-x-1 px-6">
                {sessionTabs.map((tabName) => (
                  <button
                    key={tabName}
                    onClick={() => setActiveTab(tabName)}
                    className={`px-6 py-4 text-sm font-medium rounded-t-lg transition-all duration-200 ${
                      activeTab === tabName
                        ? 'bg-white text-blue-700 border-b-2 border-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {tabName}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-slate-800">{activeTab} Sessions</h3>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                        {getSessionsByType(activeTab).length} session{getSessionsByType(activeTab).length !== 1 ? 's' : ''}
                      </span>
                      <button
                        onClick={openFieldsModal}
                        className="text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                      >
                        Fields to Display
                      </button>
                    </div>
                  </div>
                  {getSessionsByType(activeTab).length === 0 ? (
                    <div className="text-center py-12">
                      <div className="mx-auto h-12 w-12 text-slate-400 mb-4">
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-slate-900 mb-2">No {activeTab} sessions found</h3>
                      <p className="text-slate-500">Create your first {activeTab} session using the "New Session" button above.</p>
                    </div>
                  ) : (
        <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
                          <tr>
                            {getVisibleFieldsForCurrentTab().map((fieldName) => (
                              <th key={fieldName} className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                {fieldName}
                              </th>
                            ))}
                            <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                          {getSessionsByType(activeTab).map((session, index) => (
                            <tr 
                              key={session.id} 
                              className={`hover:bg-blue-100 transition-colors duration-150 cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-gray-100'}`}
                              onClick={() => handleViewSessionDetails(session)}
                            >
                              {getVisibleFieldsForCurrentTab().map((fieldName) => (
                                <td key={fieldName} className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                  {renderFieldValueForTable(session, fieldName)}
                                </td>
                              ))}
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                <div className="flex gap-2">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditSession(session);
                                    }}
                                    className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                                    title="Edit Session"
                                  >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteSession(session);
                                    }}
                                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                                    title="Delete Session"
                                  >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : !loadingSessions && !sessionsError ? (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <div className="text-center text-slate-500 py-8">
              No sessions found for this client. Create your first session using the "New Session" button above.
            </div>
          </div>
        ) : null}
        </div>

      {/* Edit Session Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black bg-opacity-50 pt-8">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] m-4 overflow-hidden">
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 4rem)' }}>
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-slate-700">Edit Session</h3>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingSession(null);
                    setEditForm({});
                  }}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Session Info */}
              <div className="bg-slate-50 rounded-lg p-4 mb-6">
                <p className="text-sm font-medium text-slate-700 mb-2">Session Information:</p>
                <div className="grid grid-cols-1 gap-3 text-sm text-slate-600">
                  <div>
                    <span className="font-medium">Type:</span> {editingSession?.emr_name}
                  </div>
                  <div>
                    <span className="font-medium">Client:</span> {editingSession?.client_id_name}
                  </div>
                  <div>
                    <span className="font-medium">Created:</span> {editingSession?.created_at ? new Date(editingSession.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    }) : '—'}
                  </div>
                </div>
              </div>

              {/* Edit Form */}
              <div className="space-y-4">
                {/* Dynamic Fields - Show all available fields for this EMR type */}
                {editingSession && (
                  <div className="space-y-4 border-t pt-4">
                    <h4 className="text-lg font-medium text-slate-700">Session Fields</h4>
                    {/* Get all available fields for this EMR type */}
                    {(() => {
                      const availableFields = [];
                      if (emrTypeResults && Array.isArray(emrTypeResults)) {
                        const confirmedFields = emrTypeResults.filter(result => 
                          result.emr_type_id === editingSession.emr_type_id && result.status === "confirmed"
                        );
                        // Get unique field names to avoid duplicates (case-insensitive)
                        const fieldNames = confirmedFields.map(result => result.key);
                        const uniqueFieldNames = fieldNames.filter((fieldName, index, self) => 
                          self.findIndex(f => f.toLowerCase() === fieldName.toLowerCase()) === index
                        );
                        availableFields.push(...uniqueFieldNames);
                      }
                      
                      console.log('Available fields for this EMR type in edit modal:', availableFields);
                      
                      return availableFields.map((fieldName) => {
                        // Get field type from emrTypeResults
                        const fieldType = emrTypeResults.find(result => 
                          result.emr_type_id === editingSession.emr_type_id && 
                          result.status === "confirmed" && 
                          result.key === fieldName
                        )?.type || 'text';
                        
                        // Handle client field specially - show client name instead of ID
                        if (fieldName === 'client') {
                          return (
                            <div key={fieldName}>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Client
                              </label>
                              <input
                                type="text"
                                value={editingSession?.client_id_name || editForm[fieldName] || ''}
                                onChange={(e) => setEditForm(prev => ({ ...prev, [fieldName]: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Enter client name"
                              />
                            </div>
                          );
                        }
                        
                        // Skip client_id and client id fields as they're handled by the client field above
                        if (fieldName === 'client_id' || fieldName === 'client id') {
                          return null;
                        }
                        
                        // Use the renderFieldByType function for all other fields
                        return (
                          <div key={fieldName}>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                              {fieldName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                            </label>
                            {renderFieldByType(fieldName, editForm[fieldName], fieldType)}
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}

                {/* Instructions Field - Common for all session types */}
                <div className="space-y-4 border-t pt-4">
                  <h4 className="text-lg font-medium text-slate-700">Instructions</h4>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Instructions
                    </label>
                    <textarea
                      value={editForm.instructions || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, instructions: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows="3"
                      placeholder="Enter session instructions"
                    />
                  </div>
                </div>

              </div>

              {/* Error Message */}
              {editError && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mt-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium">{editError}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-6 border-t mt-6">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingSession(null);
                    setEditForm({});
                  }}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors"
                  disabled={savingSession}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSessionChanges}
                  disabled={savingSession}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    savingSession
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                  }`}
                >
                  {savingSession ? (
                    <div className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </div>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            {/* Header */}
            <div className="bg-red-50 px-6 py-4 border-b border-red-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-lg font-medium text-red-800">Delete Session</h3>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="px-6 py-4">
              <p className="text-sm text-slate-600 mb-4">
                Are you sure you want to delete this session? This action cannot be undone.
              </p>
              <div className="bg-slate-50 rounded-lg p-3 mb-4">
                <p className="text-xs font-medium text-slate-700 mb-1">Session Details:</p>
                <p className="text-xs text-slate-600">ID: {sessionToDelete?.id?.slice(0, 8)}...</p>
                <p className="text-xs text-slate-600">Type: {sessionToDelete?.emr_name}</p>
                <p className="text-xs text-slate-600">Created: {sessionToDelete?.created_at}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-slate-50 px-6 py-4 flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSessionToDelete(null);
                }}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                disabled={deletingSession}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteSession}
                disabled={deletingSession}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deletingSession ? (
                  <div className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </div>
                ) : (
                  'Delete Session'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Session Modal */}
      {showNewSessionModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black bg-opacity-30 pt-8">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] m-4">
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 4rem)' }}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-slate-700">Create New Session</h3>
                <button
                  onClick={() => {
                    setShowNewSessionModal(false);
                    setSelectedType('');
                    setSelectedClient('');
                    setSessionForm({
                      is_no_show: false,
                      no_show_action: '',
                      staff_providing_service: '',
                      program_name: '',
                      location_where_session_took_place: '',
                      service_facility_address: '',
                      delivered_off_site: false,
                      client: '',
                      appt_date: '',
                      duration: '',
                      instructions: ''
                    });
                  }}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              
              {/* Type Dropdown */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Type *
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loadingEmrTypes}
                  required
                >
                  <option value="">
                    {loadingEmrTypes ? 'Loading EMR types...' : 'Select a session type'}
                  </option>
                  {emrTypes && Array.isArray(emrTypes) && emrTypes.map((type) => (
                    <option key={type?.id || 'unknown'} value={type?.id || ''}>
                      {safeString(type?.name)}
                    </option>
                  ))}
                </select>
                {emrTypesError && (
                  <p className="text-red-600 text-sm mt-1">{emrTypesError}</p>
                )}
              </div>

              {/* Client Dropdown - Pre-filled and disabled */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Client *
                </label>
                <select
                  value={selectedClient}
                  onChange={(e) => setSelectedClient(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  disabled={true}
                  required
                >
                  <option value="">
                    {loadingClients ? 'Loading clients...' : 'Select a client'}
                  </option>
                  {clients && Array.isArray(clients) && clients.map((client) => (
                    <option key={client?.id || 'unknown'} value={client?.id || ''}>
                      {safeString(client?.first_name)} {safeString(client?.last_name)}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-slate-500 mt-1">Pre-filled with current client</p>
                {clientsError && (
                  <p className="text-red-600 text-sm mt-1">{clientsError}</p>
                )}
              </div>

              {/* Session Details Fields - Show only for YSL type */}
              {isYSLType() && (
                <div className="space-y-4 border-t pt-4">
                  <h4 className="text-lg font-medium text-slate-700">YSL Session Details</h4>
                  
                  {/* No Show Section */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="is_no_show"
                        checked={sessionForm.is_no_show}
                        onChange={(e) => handleFormChange('is_no_show', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="is_no_show" className="text-sm font-medium text-slate-700">
                        Is No Show
                      </label>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        No Show Action
                      </label>
                      <textarea
                        value={sessionForm.no_show_action}
                        onChange={(e) => handleFormChange('no_show_action', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows="2"
                        placeholder="Describe the action taken for no-show"
                      />
                    </div>
                  </div>

                  {/* Staff and Program */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Staff Providing Service
                    </label>
                    <input
                      type="text"
                      value={sessionForm.staff_providing_service}
                      onChange={(e) => handleFormChange('staff_providing_service', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter staff name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Program Name
                    </label>
                    <input
                      type="text"
                      value={sessionForm.program_name}
                      onChange={(e) => handleFormChange('program_name', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter program name"
                    />
                  </div>

                  {/* Location Section */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Location Where Session Took Place
                    </label>
                    <input
                      type="text"
                      value={sessionForm.location_where_session_took_place}
                      onChange={(e) => handleFormChange('location_where_session_took_place', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter location"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Service Facility Address
                    </label>
                    <textarea
                      value={sessionForm.service_facility_address}
                      onChange={(e) => handleFormChange('service_facility_address', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows="2"
                      placeholder="Enter facility address"
                    />
                  </div>

                  {/* Off Site Delivery */}
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="delivered_off_site"
                      checked={sessionForm.delivered_off_site}
                      onChange={(e) => handleFormChange('delivered_off_site', e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="delivered_off_site" className="text-sm font-medium text-slate-700">
                      Delivered Off Site
                    </label>
                  </div>
                </div>
              )}

              {/* Session Details Fields - Show only for Test Name type */}
              {isTestType() && (
                <div className="space-y-4 border-t pt-4">
                  <h4 className="text-lg font-medium text-slate-700">Test Session Details</h4>
                  
                  {/* Client */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Client
                    </label>
                    <input
                      type="text"
                      value={sessionForm.client}
                      onChange={(e) => handleFormChange('client', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter client name"
                    />
                  </div>

                  {/* Appointment Date */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Appointment Date
                    </label>
                    <input
                      type="datetime-local"
                      value={sessionForm.appt_date}
                      onChange={(e) => handleFormChange('appt_date', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={sessionForm.duration}
                      onChange={(e) => handleFormChange('duration', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter duration (e.g., 1 hour, 30 minutes)"
                    />
                  </div>

                  {/* No Show Section */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="test_is_no_show"
                        checked={sessionForm.is_no_show}
                        onChange={(e) => handleFormChange('is_no_show', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="test_is_no_show" className="text-sm font-medium text-slate-700">
                        Is No Show
                      </label>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        No Show Action
                      </label>
                      <textarea
                        value={sessionForm.no_show_action}
                        onChange={(e) => handleFormChange('no_show_action', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows="2"
                        placeholder="Describe the action taken for no-show"
                      />
                    </div>
                  </div>

                  {/* Staff and Program */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Staff Providing Service
                    </label>
                    <input
                      type="text"
                      value={sessionForm.staff_providing_service}
                      onChange={(e) => handleFormChange('staff_providing_service', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter staff name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Program Name
                    </label>
                    <input
                      type="text"
                      value={sessionForm.program_name}
                      onChange={(e) => handleFormChange('program_name', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter program name"
                    />
                  </div>
                </div>
              )}

              {/* Instructions Field - Common for all session types */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="text-lg font-medium text-slate-700">Instructions</h4>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Instructions
                  </label>
                  <textarea
                    value={sessionForm.instructions || ''}
                    onChange={(e) => handleFormChange('instructions', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="3"
                    placeholder="Enter session instructions"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 pt-6 border-t">
                <button
                  onClick={handleCreateSession}
                  disabled={!isFormValid || creatingSession}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isFormValid && !creatingSession
                      ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer' 
                      : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  }`}
                >
                  {creatingSession ? 'Creating...' : 'Create Session'}
                </button>
                <button
                  onClick={() => {
                    setShowNewSessionModal(false);
                    setSelectedType('');
                    setSelectedClient('');
                    setSessionForm({
                      is_no_show: false,
                      no_show_action: '',
                      staff_providing_service: '',
                      program_name: '',
                      location_where_session_took_place: '',
                      service_facility_address: '',
                      delivered_off_site: false,
                      client: '',
                      appt_date: '',
                      duration: '',
                      instructions: ''
                    });
                  }}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fields to Display Modal */}
      {showFieldsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 overflow-hidden">
            {/* Header */}
            <div className="bg-blue-50 px-6 py-4 border-b border-blue-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-blue-800">Select Fields to Display</h3>
                <button
                  onClick={() => setShowFieldsModal(false)}
                  className="text-blue-400 hover:text-blue-600 bg-white rounded-full p-1"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="grid grid-cols-3 gap-0">
                {/* Available Fields */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-700">Available Fields</h4>
                  <div className="border border-slate-200 rounded-lg h-64 overflow-y-auto">
                    {availableFields.map((field) => (
                      <div
                        key={field}
                        onClick={() => setSelectedAvailableField(field)}
                        className={`p-3 cursor-pointer border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors ${
                          selectedAvailableField === field ? 'bg-blue-50 border-blue-200' : ''
                        }`}
                      >
                        <span className="text-sm text-slate-700">{formatFieldName(field)}</span>
                      </div>
                    ))}
                    {availableFields.length === 0 && (
                      <div className="p-3 text-sm text-slate-500 text-center">
                        No available fields
                      </div>
                    )}
                  </div>
                </div>

                {/* Movement Controls */}
                <div className="flex flex-col justify-center items-center">
                  <button
                    onClick={moveFieldToVisible}
                    disabled={!selectedAvailableField}
                    className={`p-1.5 rounded-t transition-colors border-b-0 ${
                      selectedAvailableField
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <ChevronRightIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={moveFieldToAvailable}
                    disabled={!selectedVisibleField}
                    className={`p-1.5 rounded-b transition-colors border-t-0 ${
                      selectedVisibleField
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeftIcon className="w-4 h-4" />
                  </button>
                </div>

                                {/* Visible Fields */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-700">Visible Fields</h4>
                  <div className="flex items-start gap-2">
                    <div className="border border-slate-200 rounded-lg h-64 overflow-y-auto flex-1">
                      {visibleFields.map((field) => (
                        <div
                          key={field}
                          onClick={() => setSelectedVisibleField(field)}
                          className={`p-3 cursor-pointer border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors ${
                            selectedVisibleField === field ? 'bg-blue-50 border-blue-200' : ''
                          }`}
                        >
                          <span className="text-sm text-slate-700">{formatFieldName(field)}</span>
                        </div>
                      ))}
                      {visibleFields.length === 0 && (
                        <div className="p-3 text-sm text-slate-500 text-center">
                          No visible fields
                        </div>
                      )}
                    </div>
                    
                    {/* Reorder Controls - Positioned outside on the right side */}
                    <div className="flex flex-col justify-center items-center">
                      <button
                        onClick={moveFieldUp}
                        disabled={!selectedVisibleField || visibleFields.indexOf(selectedVisibleField) <= 0}
                        className={`p-1.5 rounded-t transition-colors border-b-0 ${
                          selectedVisibleField && visibleFields.indexOf(selectedVisibleField) > 0
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                        title="Move field up"
                      >
                        <ChevronUpIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={moveFieldDown}
                        disabled={!selectedVisibleField || visibleFields.indexOf(selectedVisibleField) >= visibleFields.length - 1}
                        className={`p-1.5 rounded-b transition-colors border-t-0 ${
                          selectedVisibleField && visibleFields.indexOf(selectedVisibleField) < visibleFields.length - 1
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                        title="Move field down"
                      >
                        <ChevronDownIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-slate-50 px-6 py-4 flex gap-3 justify-end">
              <button
                onClick={() => setShowFieldsModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveFieldDisplayConfig}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
};

export default ClientDetail; 