import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { environment } from './environment';
import { PlusIcon, PencilIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';

// Helper function to get token
function getToken() {
  return localStorage.getItem("token");
}

// Error Boundary Component
class SessionsErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Sessions Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full flex flex-col items-center justify-center p-8">
          <div className="text-red-600 text-lg mb-4">Something went wrong with the Sessions component</div>
          <div className="text-slate-600 mb-4">Error: {this.state.error?.message}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const Sessions = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewSession, setShowNewSession] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  
  // Real EMR types from API
  const [emrTypes, setEmrTypes] = useState([]);
  const [loadingEmrTypes, setLoadingEmrTypes] = useState(false);
  const [emrTypesError, setEmrTypesError] = useState('');
  
  // Real clients from API
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [clientsError, setClientsError] = useState('');

  // Session form data
  const [sessionForm, setSessionForm] = useState({
    // YSL fields
    is_no_show: false,
    no_show_action: '',
    staff_providing_service: '',
    program_name: '',
    location_where_session_took_place: '',
    service_facility_address: '',
    delivered_off_site: false,
    // Test fields
    client: '',
    appt_date: '',
    duration: '',
    // Common field
    instructions: ''
  });

  // Session creation state
  const [creatingSession, setCreatingSession] = useState(false);
  const [sessionError, setSessionError] = useState('');
  const [sessionSuccess, setSessionSuccess] = useState('');

  // Tab management
  const [activeTab, setActiveTab] = useState('');
  const [sessionTabs, setSessionTabs] = useState([]);

  // Fetch Sessions
  const fetchSessions = async () => {
    try {
      const response = await fetch(`${environment.apiUrl}/sessions`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('=== SESSIONS FETCHED ===');
        console.log('Raw sessions data:', data);
        console.log('Sessions count:', data.length);
        console.log('Is data an array?', Array.isArray(data));
        console.log('Data type:', typeof data);
        if (Array.isArray(data) && data.length > 0) {
          console.log('First session client_id_name:', data[0].client_id_name);
          console.log('First session client_id:', data[0].client_id);
          console.log('All sessions client_id_name values:', data.map(s => ({ id: s.id, client_id_name: s.client_id_name, emr_name: s.emr_name })));
        }
        if (Array.isArray(data)) {
          console.log('Session types found:', data.map(s => ({ id: s.emr_type_id, name: s.emr_type_name })));
        } else {
          console.log('Data is not an array, structure:', Object.keys(data));
        }
        setSessions(data);
        
        // Create tabs based on unique EMR types
        console.log('=== TAB CREATION DEBUG ===');
        console.log('All emr_name values:', data.map(s => s.emr_name));
        console.log('After safeString:', data.map(s => safeString(s.emr_name)));
        console.log('After filtering:', data.map(s => safeString(s.emr_name)).filter(type => type !== 'Unknown Type'));
        
        // More robust deduplication with case-insensitive comparison and trimming
        const emrNames = data.map(session => safeString(session.emr_name)).filter(type => type !== 'Unknown Type');
        const uniqueTypes = emrNames.filter((type, index, self) => 
          self.findIndex(t => t.toLowerCase().trim() === type.toLowerCase().trim()) === index
        );
        console.log('Final unique types for tabs:', uniqueTypes);
        console.log('========================');
        setSessionTabs(uniqueTypes);
        
        // Set first tab as active if no active tab
        if (uniqueTypes.length > 0 && !activeTab) {
          setActiveTab(uniqueTypes[0]);
        }
        console.log('Active tab set to:', uniqueTypes.length > 0 && !activeTab ? uniqueTypes[0] : activeTab);
        console.log('========================');
      } else {
        console.error('Failed to fetch sessions');
      }
    } catch (err) {
      console.error('Network error fetching sessions:', err);
    } finally {
      setLoading(false);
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
        console.log('EMR Type names:', data.map(type => type.name));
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

  useEffect(() => {
    // Fetch all data on component mount
    fetchSessions();
    fetchEmrTypes();
    fetchClients();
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

  const handleTypeChange = (emrTypeId) => {
    console.log('Type changed to:', emrTypeId);
    const selectedEmrType = emrTypes.find(type => type.id === emrTypeId);
    console.log('Selected EMR Type:', selectedEmrType);
    console.log('Is YSL type?', selectedEmrType?.name === 'YSL');
    console.log('Is Test Name type?',  selectedEmrType?.name === 'Test Name');
    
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

  const handleClientChange = (clientId) => {
    setSelectedClient(clientId);
  };

  const handleFormChange = (field, value) => {
    console.log(`handleFormChange called with field: ${field}, value: ${value}`);
    setSessionForm(prev => {
      const newState = {
        ...prev,
        [field]: value
      };
      console.log('New sessionForm state:', newState);
      return newState;
    });
  };

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingSession, setSavingSession] = useState(false);
  const [editError, setEditError] = useState('');

  // Handle Edit Session
  const handleEditSession = (session) => {
    console.log('=== EDIT SESSION DEBUG ===');
    console.log('Session data received:', session);
    console.log('session.instructions:', session.instructions);
    console.log('session.instructions type:', typeof session.instructions);
    console.log('session.manual_instructions:', session.manual_instructions);
    console.log('session.manual_instructions type:', typeof session.manual_instructions);
    console.log('session.client_id_name:', session.client_id_name);
    console.log('session.client field:', session.client);
    console.log('All session keys:', Object.keys(session));
    setEditingSession(session);
    setEditError('');
    // Pre-fill the edit form with current session data
    const editFormData = {
      is_no_show: session.is_no_show || false,
      no_show_action: session.no_show_action || '',
      staff_providing_service: session.staff_providing_service || '',
      program_name: session.program_name || '',
      location_where_session_took_place: session.location_where_session_took_place || '',
      service_facility_address: session.service_facility_address || '',
      delivered_off_site: session.delivered_off_site || false,
      client: session.client || '', // Keep this independent - don't use client_id_name
      appt_date: session.appt_date || '',
      duration: session.duration || '',
      instructions: session.instructions || session.manual_instructions || ''
    };
    console.log('Edit form data being set:', editFormData);
    console.log('Client field in edit form:', editFormData.client);
    setEditForm(editFormData);
    setShowEditModal(true);
  };

  // Handle View Session Details
  const handleViewSessionDetails = (session) => {
    navigate(`/sessions/${session.id}`);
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
      
      // Only include fields that are relevant to the session type
      if (editingSession.emr_name === 'YSL') {
        updateData.is_no_show = Boolean(editForm.is_no_show);
        updateData.no_show_action = editForm.no_show_action || '';
        updateData.staff_providing_service = editForm.staff_providing_service || '';
        updateData.program_name = editForm.program_name || '';
        updateData.location_where_session_took_place = editForm.location_where_session_took_place || '';
        updateData.service_facility_address = editForm.service_facility_address || '';
        updateData.delivered_off_site = Boolean(editForm.delivered_off_site);
      } else if (editingSession.emr_name === 'Test Name') {
        // Client field is independent - always send it as entered
        updateData.client = editForm.client || '';
        
        // Handle date formatting for appointment date
        if (editForm.appt_date && editForm.appt_date.trim() !== '') {
          try {
            const date = new Date(editForm.appt_date);
            if (!isNaN(date.getTime())) {
              updateData.appt_date = date.toISOString();
            } else {
              updateData.appt_date = null;
            }
          } catch (error) {
            updateData.appt_date = null;
          }
        } else {
          // Send null for empty date fields
          updateData.appt_date = null;
        }
        
        updateData.duration = editForm.duration || '';
        updateData.is_no_show = Boolean(editForm.is_no_show);
        updateData.no_show_action = editForm.no_show_action || '';
        updateData.staff_providing_service = editForm.staff_providing_service || '';
        updateData.program_name = editForm.program_name || '';
      }

      console.log('=== SESSION UPDATE DEBUG ===');
      console.log('Updating session with data:', updateData);
      console.log('Full updateData object:', JSON.stringify(updateData, null, 2));
      console.log('Original session client_id_name:', editingSession.client_id_name);
      console.log('Original session client field:', editingSession.client);
      console.log('Edit form client field:', editForm.client);
      console.log('API URL:', `${environment.apiUrl}/sessions/${editingSession.id}`);
      console.log('Session ID:', editingSession.id);
      console.log('Session ID type:', typeof editingSession.id);
      console.log('Session ID length:', editingSession.id ? editingSession.id.length : 'No ID');
      
      const requestBody = JSON.stringify(updateData);
      console.log('Request body being sent:', requestBody);
      console.log('Request headers:', {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      });
      console.log('Token being sent:', getToken());
      console.log('Token length:', getToken() ? getToken().length : 'No token');
      
      const response = await fetch(`${environment.apiUrl}/sessions/${editingSession.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: requestBody,
      });

      if (response.ok) {
        const updatedSession = await response.json();
        console.log('Session updated successfully:', updatedSession);
        console.log('Updated session client_id_name:', updatedSession.client_id_name);
        console.log('Updated session client field:', updatedSession.client);
        
        // Update the sessions list with the new data, preserving client_id_name
        setSessions(prevSessions => 
          prevSessions.map(session => 
            session.id === editingSession.id 
              ? { 
                  ...session, 
                  ...updatedSession,
                  // Preserve client_id_name if it's not in the response
                  client_id_name: updatedSession.client_id_name || session.client_id_name
                }
              : session
          )
        );
        
        // Close modal and show success
        setShowEditModal(false);
        setEditingSession(null);
        setEditForm({});
        setSessionSuccess('Session updated successfully!');
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('=== UPDATE ERROR DEBUG ===');
        console.error('Response status:', response.status);
        console.error('Response status text:', response.statusText);
        console.error('Full error response:', errorData);
        console.error('Error detail:', errorData.detail);
        console.error('Error detail type:', typeof errorData.detail);
        
        // Expand the error detail to see the specific validation error
        if (Array.isArray(errorData.detail)) {
          console.error('Validation errors:');
          errorData.detail.forEach((error, index) => {
            console.error(`Error ${index + 1}:`, error);
            console.error(`  Type: ${error.type}`);
            console.error(`  Location: ${error.loc}`);
            console.error(`  Message: ${error.msg}`);
            console.error(`  Input: ${error.input}`);
          });
        }
        console.error('========================');
        setEditError(typeof errorData.detail === 'string' ? errorData.detail : 'Failed to update session');
      }
    } catch (err) {
      console.error('Network error updating session:', err);
      setEditError('Network error updating session');
    } finally {
      setSavingSession(false);
    }
  };

  // Delete confirmation state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [deletingSession, setDeletingSession] = useState(false);
  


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
        await fetchSessions();
      } else {
        setSessionError('Failed to delete session');
      }
    } catch (err) {
      setSessionError('Network error deleting session');
    } finally {
      setDeletingSession(false);
    }
  };

  const handleCreateSession = async () => {
    // Debug: Log the current form state
    console.log('=== FORM STATE DEBUG ===');
    console.log('Current sessionForm:', sessionForm);
    console.log('sessionForm.instructions:', sessionForm.instructions);
    console.log('sessionForm.instructions type:', typeof sessionForm.instructions);
    console.log('========================');
    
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
      };

      // Add manual_instructions field (common for all types)
      console.log('=== MANUAL_INSTRUCTIONS DEBUG ===');
      console.log('sessionForm.instructions:', sessionForm.instructions);
      console.log('sessionForm.instructions type:', typeof sessionForm.instructions);
      console.log('sessionForm.instructions length:', sessionForm.instructions ? sessionForm.instructions.length : 'undefined');
      sessionData.manual_instructions = sessionForm.instructions || '';
      console.log('sessionData.manual_instructions after assignment:', sessionData.manual_instructions);
      console.log('========================');

      // Only add YSL-specific fields if it's a YSL type
      if (isYSLType()) {
        console.log('Adding YSL fields to session data');
        // Clean up the form data to ensure proper types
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
        console.log('Cleaned YSL form data:', cleanedFormData);
      }
      
      // Only add Test-specific fields if it's a Test type
      if (isTestType()) {
        console.log('Adding Test fields to session data');
        // Clean up the form data to ensure proper types
        const cleanedFormData = {
          client: sessionForm.client || '',
          appt_date: sessionForm.appt_date || null,  // Send null for empty dates
          duration: sessionForm.duration || '',
          is_no_show: Boolean(sessionForm.is_no_show),
          no_show_action: sessionForm.no_show_action || '',
          staff_providing_service: sessionForm.staff_providing_service || '',
          program_name: sessionForm.program_name || '',
        };
        Object.assign(sessionData, cleanedFormData);
        console.log('Cleaned Test form data:', cleanedFormData);
      }

      // Debug logging - log what we're about to send
      console.log('=== SESSION CREATION DEBUG ===');
      console.log('environment.apiUrl:', environment.apiUrl);
      console.log('selectedType:', selectedType, 'type:', typeof selectedType);
      console.log('selectedClient:', selectedClient, 'type:', typeof selectedClient);
      console.log('isYSLType():', isYSLType());
      console.log('sessionForm:', sessionForm);
      console.log('Final sessionData to send:', sessionData);
      console.log('API URL:', `${environment.apiUrl}/sessions`);
      console.log('Full URL being called:', `${environment.apiUrl}/sessions`);
      
      // Validate data types before sending
      if (!selectedType || selectedType === '') {
        console.error('ERROR: selectedType is empty or invalid');
        setSessionError('Please select a valid EMR Type');
        setCreatingSession(false);
        return;
      }
      
      if (!selectedClient || selectedClient === '') {
        console.error('ERROR: selectedClient is empty or invalid');
        setSessionError('Please select a valid Client');
        setCreatingSession(false);
        return;
      }
      
      // Ensure UUIDs are valid format (basic check)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(selectedType)) {
        console.error('ERROR: selectedType is not a valid UUID:', selectedType);
        setSessionError('Invalid EMR Type format');
        setCreatingSession(false);
        return;
      }
      
      if (!uuidRegex.test(selectedClient)) {
        console.error('ERROR: selectedClient is not a valid UUID:', selectedClient);
        setSessionError('Invalid Client format');
        setCreatingSession(false);
        return;
      }
      
      // Log the expected schema format for debugging
      console.log('Expected schema format:');
      console.log('- emr_type_id: UUID (required)');
      console.log('- client_id: UUID (required)');
      console.log('- is_no_show: boolean (optional, for YSL)');
      console.log('- no_show_action: string (optional, for YSL)');
      console.log('- staff_providing_service: string (optional, for YSL)');
      console.log('- program_name: string (optional, for YSL)');
      console.log('- location_where_session_took_place: string (optional, for YSL)');
      console.log('- service_facility_address: string (optional, for YSL)');
      console.log('- delivered_off_site: boolean (optional, for YSL)');
      
      console.log('================================');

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
        console.log('=== SUCCESS RESPONSE ===');
        console.log('Response data:', data);
        console.log('Created session type:', data.emr_type_name || 'No type name in response');
        console.log('Created session type ID:', data.emr_type_id);
        console.log('=======================');
        setSessionSuccess('Session created successfully!');
        setShowNewSession(false);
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
        
        // Refresh sessions and update tabs
        await fetchSessions();
        
        // Add new tab if this type doesn't exist yet
        const selectedEmrType = emrTypes.find(type => type.id === selectedType);
        if (selectedEmrType && !sessionTabs.includes(selectedEmrType.name)) {
          setSessionTabs(prev => [...prev, selectedEmrType.name]);
          setActiveTab(selectedEmrType.name);
        }
      } else {
        console.log('=== ERROR RESPONSE ===');
        console.log('Response status:', response.status);
        console.log('Response statusText:', response.statusText);
        const errorData = await response.json().catch(() => ({}));
        console.log('Error response data:', errorData);
        console.log('====================');
        setSessionError(errorData.detail || 'Failed to create session');
      }
    } catch (err) {
      setSessionError('Network error creating session');
    } finally {
      setCreatingSession(false);
    }
  };

  // Check if form is valid (both dropdowns have values)
  const isFormValid = selectedType && selectedClient;

  // Check if selected type is YSL
  const isYSLType = () => {
    const selectedEmrType = emrTypes.find(type => type.id === selectedType);
    return selectedEmrType?.name === 'YSL';
  };

  // Check if selected type is test
  const isTestType = () => {
    const selectedEmrType = emrTypes.find(type => type.id === selectedType);
    console.log('Checking if Test Name type:', selectedEmrType?.name);
    // Check for various test-related names
    return selectedEmrType?.name === 'Test Name';
  };

  // Get sessions for a specific type
  const getSessionsByType = (typeName) => {
    console.log('=== SESSION FILTERING DEBUG ===');
    console.log('Looking for sessions of type:', typeName);
    console.log('All sessions:', sessions);
    console.log('Active tab:', activeTab);
    
    const filteredSessions = sessions.filter(session => {
      console.log('Checking session:', session);
      console.log('Session emr_name:', session.emr_name, typeof session.emr_name);
      console.log('Session emr_type_id:', session.emr_type_id);
      console.log('Comparing with typeName:', typeName);
      console.log('Match?', session.emr_name === typeName);
      return session.emr_name === typeName;
    });
    
    console.log('Filtered sessions for type:', typeName, filteredSessions);
    console.log('================================');
    return filteredSessions;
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
      // Check if it's a validation error object
      if (value.msg) return value.msg;
      if (value.message) return value.message;
      if (value.error) return value.error;
      return fallback;
    }
    return fallback;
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

  if (loading) {
    return (
      <div className="w-full flex flex-col items-center justify-center">
        <div className="text-lg text-slate-700">Loading sessions...</div>
      </div>
    );
  }

  // Debug logging with safety checks
  try {
    console.log('=== COMPONENT RENDER DEBUG ===');
    console.log('Component render - sessions:', sessions);
    console.log('Component render - sessions length:', sessions?.length);
    console.log('Component render - sessions is array:', Array.isArray(sessions));
    console.log('Component render - emrTypes:', emrTypes);
    console.log('Component render - clients:', clients);
    console.log('Component render - sessionTabs:', sessionTabs);
    console.log('Component render - activeTab:', activeTab);
    console.log('================================');
  } catch (debugError) {
    console.error('Error in debug logging:', debugError);
  }

  try {
    return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-700">Sessions</h2>
        <button
          onClick={() => setShowNewSession(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          New Session
        </button>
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
              <p className="text-sm font-medium">{typeof sessionError === 'string' ? sessionError : sessionError?.msg || sessionError?.message || JSON.stringify(sessionError)}</p>
            </div>
          </div>
        </div>
      )}

      {/* New Session Modal */}
      {showNewSession && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black bg-opacity-30 pt-8">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] m-4">
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 4rem)' }}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-slate-700">Create New Session</h3>
                <button
                  onClick={() => {
                    setShowNewSession(false);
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
                  <p className="text-red-600 text-sm mt-1">{typeof emrTypesError === 'string' ? emrTypesError : emrTypesError?.msg || emrTypesError?.message || JSON.stringify(emrTypesError)}</p>
                )}
              </div>

              {/* Client Dropdown */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Client *
                </label>
                <select
                  value={selectedClient}
                  onChange={(e) => handleClientChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loadingClients}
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
                {clientsError && (
                  <p className="text-red-600 text-sm mt-1">{typeof clientsError === 'string' ? clientsError : clientsError?.msg || clientsError?.message || JSON.stringify(clientsError)}</p>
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

              {/* Instructions Field - Common for all types */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="text-lg font-medium text-slate-700">Instructions</h4>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Instructions
                  </label>
                  <textarea
                    value={sessionForm.instructions}
                    onChange={(e) => {
                      console.log('Instructions onChange triggered with value:', e.target.value);
                      handleFormChange('instructions', e.target.value);
                    }}
                    onFocus={() => console.log('Instructions textarea focused, current value:', sessionForm.instructions)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="3"
                    placeholder="Enter any special instructions for this session"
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
                    setShowNewSession(false);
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

      {/* Sessions Tabs */}
      {sessionTabs.length > 0 && sessions && Array.isArray(sessions) ? (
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
                  <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    {getSessionsByType(activeTab).length} session{getSessionsByType(activeTab).length !== 1 ? 's' : ''}
                  </span>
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
                          {activeTab === 'Test Name' ? (
                            <>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                Type
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                Client
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                Appointment Date
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                Duration
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                Is No Show
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                Created At
                              </th>
                            </>
                          ) : (
                            <>
                              {activeTab === 'YSL' ? (
                                <>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Type
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Client
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Staff
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Program
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Location
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Off Site
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Created At
                                  </th>
                                </>
                              ) : (
                                <>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Client
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Type
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-blue-700 uppercase tracking-wider">
                                    Created At
                                  </th>
                                </>
                              )}
                            </>
                          )}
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
                            {activeTab === 'Test Name' ? (
                              <>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                  <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-md text-xs font-semibold">
                                    {safeRender(session.emr_name)}
                                  </span>
                                </td>
                                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      {safeRender(session.client_id_name)}
                                    </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                  {safeRender(session.appt_date)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                  {safeRender(session.duration)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    session.is_no_show ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                  }`}>
                                    {session.is_no_show ? 'Yes' : 'No'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                  {safeRender(session.created_at)}
                                </td>
                              </>
                            ) : (
                              <>
                                {activeTab === 'YSL' ? (
                                  <>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-md text-xs font-semibold">
                                        {safeRender(session.emr_name)}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      {safeRender(session.client_id_name)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-md text-xs font-medium">
                                        {safeRender(session.staff_providing_service)}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-md text-xs font-medium">
                                        {safeRender(session.program_name)}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-md text-xs font-medium">
                                        {safeRender(session.location_where_session_took_place)}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        session.delivered_off_site ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                      }`}>
                                        {session.delivered_off_site ? 'Yes' : 'No'}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                      {safeRender(session.created_at)}
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      {safeRender(session.client_id_name)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                      <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-md text-xs font-semibold">
                                        {safeRender(session.emr_name)}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                      {safeRender(session.created_at)}
                                    </td>
                                  </>
                                )}
                              </>
                            )}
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
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="text-center text-slate-500 py-8">
            No sessions found. Create your first session using the "New Session" button above.
          </div>
        </div>
      )}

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
                <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
                  <div>
                    <span className="font-medium">ID:</span> {editingSession?.id?.slice(0, 8)}...
                  </div>
                  <div>
                    <span className="font-medium">Type:</span> {editingSession?.emr_name}
                  </div>
                  <div>
                    <span className="font-medium">Client:</span> {editingSession?.client_id_name}
                  </div>
                  <div>
                    <span className="font-medium">Created:</span> {editingSession?.created_at}
                  </div>
                </div>
              </div>

              {/* Edit Form */}
              <div className="space-y-4">
                {/* YSL Fields */}
                {editingSession?.emr_name === 'YSL' && (
                  <div className="space-y-4 border-t pt-4">
                    <h4 className="text-lg font-medium text-slate-700">YSL Session Fields</h4>
                    
                    {/* No Show Section */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="edit_is_no_show"
                          checked={editForm.is_no_show}
                          onChange={(e) => setEditForm(prev => ({ ...prev, is_no_show: e.target.checked }))}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label htmlFor="edit_is_no_show" className="text-sm font-medium text-slate-700">
                          Is No Show
                        </label>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          No Show Action
                        </label>
                        <textarea
                          value={editForm.no_show_action}
                          onChange={(e) => setEditForm(prev => ({ ...prev, no_show_action: e.target.value }))}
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
                        value={editForm.staff_providing_service}
                        onChange={(e) => setEditForm(prev => ({ ...prev, staff_providing_service: e.target.value }))}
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
                        value={editForm.program_name}
                        onChange={(e) => setEditForm(prev => ({ ...prev, program_name: e.target.value }))}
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
                        value={editForm.location_where_session_took_place}
                        onChange={(e) => setEditForm(prev => ({ ...prev, location_where_session_took_place: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter location"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Service Facility Address
                      </label>
                      <textarea
                        value={editForm.service_facility_address}
                        onChange={(e) => setEditForm(prev => ({ ...prev, service_facility_address: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows="2"
                        placeholder="Enter facility address"
                      />
                    </div>

                    {/* Off Site Delivery */}
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="edit_delivered_off_site"
                        checked={editForm.delivered_off_site}
                        onChange={(e) => setEditForm(prev => ({ ...prev, delivered_off_site: e.target.checked }))}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="edit_delivered_off_site" className="text-sm font-medium text-slate-700">
                        Delivered Off Site
                      </label>
                    </div>
                  </div>
                )}

                {/* Test Fields */}
              {(editingSession?.emr_name === 'Test Name') && (
                  <div className="space-y-4 border-t pt-4">
                    <h4 className="text-lg font-medium text-slate-700">Test Session Fields</h4>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Client
                      </label>
                      <input
                        type="text"
                        value={editForm.client}
                        onChange={(e) => setEditForm(prev => ({ ...prev, client: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter client name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Appointment Date
                      </label>
                      <input
                        type="datetime-local"
                        value={editForm.appt_date}
                        onChange={(e) => setEditForm(prev => ({ ...prev, appt_date: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={editForm.duration}
                        onChange={(e) => setEditForm(prev => ({ ...prev, duration: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter duration (e.g., 1 hour, 30 minutes)"
                      />
                    </div>

                    {/* No Show Section */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="edit_test_is_no_show"
                          checked={editForm.is_no_show}
                          onChange={(e) => setEditForm(prev => ({ ...prev, is_no_show: e.target.checked }))}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label htmlFor="edit_test_is_no_show" className="text-sm font-medium text-slate-700">
                          Is No Show
                        </label>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          No Show Action
                        </label>
                        <textarea
                          value={editForm.no_show_action}
                          onChange={(e) => setEditForm(prev => ({ ...prev, no_show_action: e.target.value }))}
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
                        value={editForm.staff_providing_service}
                        onChange={(e) => setEditForm(prev => ({ ...prev, staff_providing_service: e.target.value }))}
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
                        value={editForm.program_name}
                        onChange={(e) => setEditForm(prev => ({ ...prev, program_name: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter program name"
                      />
                    </div>
                  </div>
                )}

                {/* Instructions Field - Common for all types */}
                <div className="space-y-4 border-t pt-4">
                  <h4 className="text-lg font-medium text-slate-700">Instructions</h4>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Instructions
                    </label>
                    <textarea
                      value={editForm.instructions}
                      onChange={(e) => setEditForm(prev => ({ ...prev, instructions: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows="3"
                      placeholder="Enter any special instructions for this session"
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
                      <p className="text-sm font-medium">{typeof editError === 'string' ? editError : 'An error occurred'}</p>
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

      {/* Session Detail Modal */}

    </div>
    );
  } catch (error) {
    console.error('Error rendering Sessions component:', error);
    return (
      <div className="w-full flex flex-col items-center justify-center p-8">
        <div className="text-red-600 text-lg mb-4">Error loading sessions</div>
        <div className="text-slate-600">Please check the console for details</div>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Reload Page
        </button>
      </div>
    );
  }
};

const SessionsWithErrorBoundary = () => (
  <SessionsErrorBoundary>
    <Sessions />
  </SessionsErrorBoundary>
);

export default SessionsWithErrorBoundary; 