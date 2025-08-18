import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  XMarkIcon, 
  ArrowLeftIcon,
  ClipboardDocumentIcon,
  Cog6ToothIcon,
  UserIcon,
  CalendarIcon,
  MapPinIcon,
  HomeIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { environment } from './environment';
import { getToken } from './App';

const SessionDetail = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Session data state
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Generate sessions state
  const [generatingSessions, setGeneratingSessions] = useState(false);
  const [generatedData, setGeneratedData] = useState(null);
  const [generateError, setGenerateError] = useState('');

  // Fetch session details
  useEffect(() => {
    const fetchSessionDetails = async () => {
      try {
        const response = await fetch(`${environment.apiUrl}/sessions/${sessionId}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        if (response.ok) {
          const sessionData = await response.json();
          console.log('Session details fetched:', sessionData);
          console.log('Session data keys:', Object.keys(sessionData));
          console.log('client_id_name field:', sessionData.client_id_name);
          console.log('client_id field:', sessionData.client_id);
          console.log('session_response field:', sessionData.session_response);
          console.log('session_response type:', typeof sessionData.session_response);
          setSession(sessionData);
          
          // Set the saved session_response as generatedData if it exists
          if (sessionData.session_response) {
            console.log('Found saved session_response:', sessionData.session_response);
            setGeneratedData(sessionData.session_response);
          } else {
            console.log('No session_response found in session data');
          }
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error('Failed to fetch session details:', errorData);
          setError(errorData.detail || 'Failed to fetch session details');
        }
      } catch (err) {
        console.error('Network error fetching session details:', err);
        setError('Network error fetching session details');
      } finally {
        setLoading(false);
      }
    };

    if (sessionId) {
      fetchSessionDetails();
    }
  }, [sessionId]);

  // Helper functions
  const safeString = (value) => {
    return value || '';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Handle Generate Sessions
  const handleGenerateSessions = async () => {
    if (!sessionId) return;
    
    setGeneratingSessions(true);
    setGenerateError('');
    
    try {
      const response = await fetch(`${environment.apiUrl}/sessions/${sessionId}/generate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${getToken()}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Generated sessions data:', data);
        setGeneratedData(data);
        
        // The backend should automatically save the response to session_response field
        // If not, we would need to make a separate PUT request to update the session
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to generate sessions:', errorData);
        setGenerateError(errorData.detail || 'Failed to generate sessions');
      }
    } catch (err) {
      console.error('Network error generating sessions:', err);
      setGenerateError('Network error generating sessions');
    } finally {
      setGeneratingSessions(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-lg text-slate-700">Loading session details...</div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-red-600 text-lg mb-4">Error loading session details: {error}</div>
            <button
              onClick={() => navigate('/sessions')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to Sessions
            </button>
          </div>
        </div>
      </div>
    );
  }

  // No session found
  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-slate-600 text-lg mb-4">Session not found</div>
            <button
              onClick={() => navigate('/sessions')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to Sessions
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => {
              // Check if user came from a client page
              const referrer = location.state?.from || document.referrer;
              if (referrer && referrer.includes('/Clients/')) {
                // Extract client ID from referrer or state
                const clientId = location.state?.clientId || referrer.split('/Clients/')[1]?.split('?')[0];
                if (clientId) {
                  navigate(`/Clients/${clientId}`);
                } else {
                  navigate('/sessions');
                }
              } else {
                navigate('/sessions');
              }
            }}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to {location.state?.from?.includes('/Clients/') ? 'Client' : 'Sessions'}
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Session Details</h1>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handleGenerateSessions}
                disabled={generatingSessions}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generatingSessions ? (
                  <div className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </div>
                ) : (
                  'Generate Sessions'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Session Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side - Session Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Session Info */}
            <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 border border-slate-200 rounded-xl p-8">
              <div className="flex items-start gap-8">
                {/* Session Icon */}
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-3xl shadow-lg">
                  {session.emr_name?.charAt(0) || 'S'}
                </div>
                
                {/* Session Details */}
                <div className="flex-1">
                  <h2 className="text-4xl font-bold text-slate-900 mb-2">
                    {session.emr_name} Session
                  </h2>
                  <p className="text-slate-500 text-lg mb-6">Session Information</p>
                  
                  {/* Single Session Information Box */}
                  <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-slate-100">
                    <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-3">
                      <ClipboardDocumentIcon className="w-8 h-8 text-black" />
                      Session Information
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <UserIcon className="w-6 h-6 text-black" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">Client</p>
                                                        <p className="text-slate-500 font-normal">{session.client_id_name || ''}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <CalendarIcon className="w-6 h-6 text-black" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">Created At</p>
                          <p className="text-slate-500 font-normal">{formatDate(session.created_at)}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-4">
                        <DocumentTextIcon className="w-6 h-6 text-black mt-1" />
                        <div>
                                            <p className="text-sm font-bold text-slate-900">Instructions</p>
                  <p className="text-slate-500 font-normal whitespace-pre-wrap">{session.manual_instructions || ''}</p>
                        </div>
                      </div>

                      {/* YSL Specific Fields */}
                      {session.emr_name === 'YSL' && (
                        <>
                          <div className="flex items-center gap-4">
                            <UserIcon className="w-6 h-6 text-black" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">Staff</p>
                              <p className="text-slate-500 font-normal">{session.staff_providing_service || ''}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <DocumentTextIcon className="w-6 h-6 text-black" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">Program</p>
                              <p className="text-slate-500 font-normal">{session.program_name || ''}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <MapPinIcon className="w-6 h-6 text-black" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">Location</p>
                              <p className="text-slate-500 font-normal">{session.location_where_session_took_place || ''}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <HomeIcon className="w-6 h-6 text-black" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">Off Site</p>
                              <p className="text-slate-500 font-normal">{session.delivered_off_site ? 'Yes' : 'No'}</p>
                            </div>
                          </div>
                        </>
                      )}

                      {/* Test Specific Fields */}
                      {(session.emr_name === 'Test Name') && (
                        <>
                          <div className="flex items-center gap-4">
                            <CalendarIcon className="w-6 h-6 text-black" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">Appointment Date</p>
                              <p className="text-slate-500 font-normal">{session.appt_date || ''}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <ClockIcon className="w-6 h-6 text-black" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">Duration</p>
                              <p className="text-slate-500 font-normal">{session.duration || ''}</p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>


          </div>

          {/* Right Side - 3 Big Boxes */}
          <div className="space-y-6">
            {/* Box 1 */}
            <div className="bg-white border-2 border-slate-200 rounded-xl p-6 h-48 overflow-y-auto">
              {generateError ? (
                <div className="text-center h-full flex items-center justify-center">
                  <div className="text-red-600">
                    <span className="text-2xl mb-2">⚠️</span>
                    <p className="text-sm">Error: {generateError}</p>
                  </div>
                </div>
              ) : generatedData ? (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  </h4>
                  <pre className="text-xs text-slate-600 whitespace-pre-wrap overflow-hidden">
                    {JSON.stringify(generatedData, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="text-center h-full flex items-center justify-center">
                  <div>
                    <p className="text-xs text-slate-400 mt-1">Click "Generate Sessions" to populate</p>
                  </div>
                </div>
              )}
            </div>

            {/* Box 2 */}
            <div className="bg-white border-2 border-slate-200 rounded-xl p-6 h-48 overflow-y-auto">
              {generateError ? (
                <div className="text-center h-full flex items-center justify-center">
                  <div className="text-red-600">
                    <span className="text-2xl mb-2">⚠️</span>
                    <p className="text-sm">Error: {generateError}</p>
                  </div>
                </div>
              ) : generatedData ? (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  </h4>
                  <pre className="text-xs text-slate-600 whitespace-pre-wrap overflow-hidden">
                    {JSON.stringify(generatedData, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="text-center h-full flex items-center justify-center">
                  <div>
                    <p className="text-xs text-slate-400 mt-1">Click "Generate Sessions" to populate</p>
                  </div>
                </div>
              )}
            </div>

            {/* Box 3 */}
            <div className="bg-white border-2 border-slate-200 rounded-xl p-6 h-48 overflow-y-auto">
              {generateError ? (
                <div className="text-center h-full flex items-center justify-center">
                  <div className="text-red-600">
                    <span className="text-2xl mb-2">⚠️</span>
                    <p className="text-sm">Error: {generateError}</p>
                  </div>
                </div>
              ) : generatedData ? (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  </h4>
                  <pre className="text-xs text-slate-600 whitespace-pre-wrap overflow-hidden">
                    {JSON.stringify(generatedData, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="text-center h-full flex items-center justify-center">
                  <div>
                    <p className="text-xs text-slate-400 mt-1">Click "Generate Sessions" to populate</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionDetail; 