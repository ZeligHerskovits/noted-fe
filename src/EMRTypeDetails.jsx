import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { environment } from "./environment";
import { getToken } from "./App";
import { ArrowLeftIcon, PaperClipIcon, XMarkIcon } from "@heroicons/react/24/outline";
import ReactJson from "react-json-view";

const EMRTypeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emrType, setEmrType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [instruction, setInstruction] = useState("");
  const [report, setReport] = useState("No Response generated yet.");
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState("");
  const [showErrorModal, setShowErrorModal] = useState(false);
  const fileInputRef = React.useRef();
  const [originalInstruction, setOriginalInstruction] = useState("");
  const [savingInstruction, setSavingInstruction] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [analyzeError, setAnalyzeError] = useState("");
  const [analysisResults, setAnalysisResults] = useState(null);
  const [loadingResults, setLoadingResults] = useState(false);
  const [openPanels, setOpenPanels] = useState({});
  const [finalizeLoading, setFinalizeLoading] = useState(false);
  const [finalizeError, setFinalizeError] = useState("");
  const [showFinalizeErrorModal, setShowFinalizeErrorModal] = useState(false);
  
  // Add state for instruction modal
  const [showInstructionModal, setShowInstructionModal] = useState(false);
  const [editingInstruction, setEditingInstruction] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingKey, setEditingKey] = useState("");
  const [editingValue, setEditingValue] = useState("");
  const [savingModalInstruction, setSavingModalInstruction] = useState(false);
  
  // Track if current user started the analysis
  const [userStartedAnalysis, setUserStartedAnalysis] = useState(false);
  
  // Track if error is blocking type (409) vs non-blocking type (network error)
  const [isBlockingError, setIsBlockingError] = useState(false);
  
  // Add state for filtering analysis results
  const [filterText, setFilterText] = useState("");
  
  // Add state for status dropdown
  const [editingStatusIndex, setEditingStatusIndex] = useState(null);
  
  // Add state for status filter
  const [statusFilter, setStatusFilter] = useState("");
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  
  // Add state for row selection
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Add state for chunk-based response handling
  const [chunkResponse, setChunkResponse] = useState(null);
  const [selectedChunks, setSelectedChunks] = useState(new Set());
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmError, setConfirmError] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = React.useRef();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(null);
  const [progressInterval, setProgressInterval] = useState(null);

  useEffect(() => {
    const fetchEmrType = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setEmrType(data);
          setInstruction(data.instructions || "");
          setOriginalInstruction(data.instructions || "");
          
          // If EMR type is already processing, start progress polling automatically
          if (data.status === "processing") {
            console.log("EMR type is processing, starting automatic progress polling...");
            setUserStartedAnalysis(false); // Current user didn't start this analysis
            startProgressPolling();
          }
        } else {
          setError("Failed to fetch EMR type");
        }
      } catch (err) {
        setError("Network error");
      } finally {
        setLoading(false);
      }
    };
    fetchEmrType();
    // Clear any previous errors when component loads
    setReportError("");
  }, [id]);

  // Handle clicking outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  // Cleanup progress interval on unmount
  useEffect(() => {
    return () => {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    };
  }, [progressInterval]);

  // Fetch analysis results on page load
  useEffect(() => {
    const loadAnalysisResults = async () => {
      try {
        const response = await fetch(`${environment.apiUrl}/emr-types/${id}/results`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setAnalysisResults(data);
          }
        }
        // Don't show error if no results exist yet
      } catch (err) {
        // Don't show error if no results exist yet
        console.log("No analysis results found yet");
      }
    };

    if (id) {
      loadAnalysisResults();
    }
  }, [id]);

  // Fetch response on page load
  useEffect(() => {
    const loadResponse = async () => {
      try {
        const response = await fetch(`${environment.apiUrl}/emr-types/${id}?response_only=true`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.response) {
            setReport(data.response);
          }
        }
        // Don't show error if no response exists yet
      } catch (err) {
        // Don't show error if no response exists yet
        console.log("No response found yet");
      }
    };

    if (id) {
      loadResponse();
    }
  }, [id]);

  const handleAnalyze = async () => {
    console.log("=== handleAnalyze called ===");
    setAnalyzeLoading(true);
    setAnalyzeError("");
    setAnalysisResults(null);
    setChunkResponse(null);
    setSelectedChunks(new Set());
    setConfirmError("");
    setAnalyzeProgress({ progress: 0, status: "starting", message: "Starting analysis..." });
    setUserStartedAnalysis(true); // Current user is starting the analysis
    
    try {
      // Start progress polling IMMEDIATELY when analysis starts
      console.log("Starting progress polling IMMEDIATELY...");
      startProgressPolling();
      
      // Update UI status to "processing" immediately
      setEmrType(prev => ({
        ...prev,
        status: "processing"
      }));
      
      // Step 1: POST to analyze endpoint
      const analyzeResponse = await fetch(`${environment.apiUrl}/ai/analyze-emr-type/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (analyzeResponse.ok) {
        const analyzeData = await analyzeResponse.json();
        console.log("Analysis response:", analyzeData);
        console.log("chunks_available:", analyzeData.chunks_available);
        console.log("message:", analyzeData.message);
        
        // Check if response contains chunks (new format)
        if (analyzeData.chunks_available && analyzeData.all_chunks) {
          setChunkResponse(analyzeData);
          setDropdownOpen(false);
          setSelectedChunks(new Set());
          setAnalysisResults(null);
          setAnalyzeProgress(null);
        } else if (analyzeData.message === "Analysis completed successfully") {
          // Step 2: GET results after analysis is complete (old format)
          await fetchResults();
          setAnalyzeProgress(null);
        }
        
        // Step 3: Refresh EMR type data to get updated status
        const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (updatedResponse.ok) {
          const updatedData = await updatedResponse.json();
          setEmrType(updatedData);
        }
      } else {
        const data = await analyzeResponse.json().catch(() => ({}));
        const errorMessage = data.detail || "Failed to start analysis.";
        setAnalyzeError(errorMessage);
        
        // Check if this is a blocking error (409 - already in progress)
        if (errorMessage.includes("already in progress")) {
          setIsBlockingError(true);
          setAnalyzeProgress(null);
          setUserStartedAnalysis(false); // Current user was not allowed to start
          // Stop progress polling since analysis failed to start
          if (progressInterval) {
            clearInterval(progressInterval);
            setProgressInterval(null);
          }
        } else {
          // Non-blocking error (like network error) - continue with progress
          setIsBlockingError(false);
          // Keep userStartedAnalysis true so progress bar continues
        }
      }
    } catch (err) {
      setAnalyzeError("Network error during analysis");
      setIsBlockingError(false); // Network error is non-blocking
      // Start progress polling even with network error - analysis might still be running on backend
      startProgressPolling();
    } finally {
      setAnalyzeLoading(false);
    }
  };

  const startProgressPolling = () => {
    console.log("startProgressPolling called");
    
    // Clear any existing interval
    if (progressInterval) {
      clearInterval(progressInterval);
    }

    const interval = setInterval(async () => {
      console.log("Polling progress...");
      try {
        const response = await fetch(`${environment.apiUrl}/ai/analyze-progress/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        if (response.ok) {
          const progressData = await response.json();
          console.log("Progress data received:", progressData);
          setAnalyzeProgress(progressData);
          
          // Update error message with current progress percentage if there's a real error
          if (analyzeError && analyzeError.includes("already in progress")) {
            if (progressData.status === "completed" || progressData.progress >= 100) {
              setAnalyzeError(""); // Clear error when analysis is complete
            } else {
              setAnalyzeError(`EMR analysis is already in progress (${progressData.progress}% complete). Please wait for it to complete.`);
            }
          }

          // If analysis is complete, stop polling and show dropdown
          if (progressData.status === "completed" || progressData.progress >= 100) {
            console.log("Analysis complete! userStartedAnalysis:", userStartedAnalysis, "isBlockingError:", isBlockingError);
            clearInterval(interval);
            setProgressInterval(null);
            setAnalyzeProgress(null);
            
            // Only show results if the current user started the analysis and no blocking error
            if (userStartedAnalysis && !isBlockingError) {
              console.log("Fetching chunks data for dropdown...");
              // Fetch chunks data to show in dropdown
              const chunksResponse = await fetch(`${environment.apiUrl}/emr-types/${id}?chunks_only=true`, {
                headers: {
                  Authorization: `Bearer ${getToken()}`,
                },
              });
              
              if (chunksResponse.ok) {
                const chunksData = await chunksResponse.json();
                console.log("Chunks data received:", chunksData);
                if (chunksData.chunks_available && chunksData.all_chunks) {
                  console.log("Setting chunk response for dropdown");
                  setChunkResponse(chunksData);
                  setDropdownOpen(false);
                  setSelectedChunks(new Set());
                  setAnalysisResults(null);
                } else {
                  console.log("No chunks available or all_chunks missing");
                }
              } else {
                console.log("Failed to fetch chunks data");
              }
            }
            
            // Refresh EMR type data
            const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
              headers: {
                Authorization: `Bearer ${getToken()}`,
              },
            });
            
            if (updatedResponse.ok) {
              const updatedData = await updatedResponse.json();
              setEmrType(updatedData);
            }
          }
        } else {
          console.error("Failed to fetch progress");
        }
      } catch (error) {
        console.error("Error fetching progress:", error);
      }
    }, 2000); // Poll every 2 seconds

    setProgressInterval(interval);
  };

  const fetchResults = async () => {
    setLoadingResults(true);
    try {
      const response = await fetch(`${environment.apiUrl}/emr-types/${id}/results`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log("Analysis results data:", data);
        // Ensure data is safe to render
        if (data && typeof data === 'object' && !Array.isArray(data)) {
          console.error("Analysis results is an object, not an array:", data);
          setAnalyzeError("Invalid analysis results format");
          setAnalyzeProgress(null);
          return;
        }
        setAnalysisResults(data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to fetch analysis results:", errorData);
        setAnalyzeError("Failed to fetch analysis results");
        setAnalyzeProgress(null);
      }
    } catch (err) {
      console.error("Network error fetching results:", err);
      setAnalyzeError("Network error fetching results");
      setAnalyzeProgress(null);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleGenerateResponse = async () => {
    setReportError("");
    setLoadingReport(true);
    try {
      // Step 1: POST to analyze-emr-file endpoint
      const response = await fetch(`${environment.apiUrl}/ai/analyze-emr-file/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ emr_type_id: id }),
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log("Analysis response:", data); // Should be {"message": "Analysis completed successfully"}
        
        // Step 2: GET results with response_only=true parameter
        const resultsResponse = await fetch(`${environment.apiUrl}/emr-types/${id}?response_only=true`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (resultsResponse.ok) {
          const resultsData = await resultsResponse.json();
          setReport(resultsData.response || "No response generated.");
        } else {
          const resultsError = await resultsResponse.json().catch(() => ({}));
          setReportError(resultsError.detail || "Failed to fetch response.");
        }
        
        // Step 3: Refresh EMR type data to get updated status
        const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (updatedResponse.ok) {
          const updatedData = await updatedResponse.json();
          setEmrType(updatedData);
        }
      } else {
        const data = await response.json().catch(() => ({}));
        console.log("Generate Response Error:", data); // Debug log
        const errorMessage = data.detail || data.error || "Failed to start analysis.";
        console.log("Setting error message:", errorMessage); // Debug log
        setReportError(errorMessage);
        setShowErrorModal(true);
      }
    } catch (err) {
      setReportError("Network error");
    } finally {
      setLoadingReport(false);
    }
  };

  const handleConfirmChunk = async () => {
    if (selectedChunks.size === 0) {
      setConfirmError("Please select at least one response from the dropdown first.");
      return;
    }

    setConfirmLoading(true);
    setConfirmError("");
    
    try {
      // Send all selected chunks to backend
      const selectedChunkArray = Array.from(selectedChunks).map(chunkIndex => {
        const chunk = chunkResponse.all_chunks.find(c => c.chunk_index === chunkIndex);
        return {
          selected_chunk_index: chunk.chunk_index,
          selected_chunk_response: chunk.response,
          selected_chunk_label: chunk.label || null
        };
      });

      const response = await fetch(`${environment.apiUrl}/ai/save-selected-chunk/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          emr_type_id: id,
          selected_chunks: selectedChunkArray
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log("Chunks saved successfully:", data);
        
        // Clear chunk response and selected chunks
        setChunkResponse(null);
        setSelectedChunks(new Set());
        setDropdownOpen(false);
        
        // Fetch and display the analysis results after saving
        await fetchResults();
        
        // Refresh EMR type data to get updated status
        const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (updatedResponse.ok) {
          const updatedData = await updatedResponse.json();
          setEmrType(updatedData);
        }
      } else {
        const data = await response.json().catch(() => ({}));
        const errorMessage = data.detail || data.error || data.msg || "Failed to save selected chunks.";
        setConfirmError(errorMessage);
      }
    } catch (err) {
      setConfirmError("Network error");
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleDeleteClick = (item) => {
    setDeleteItem(item);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteItem) return;

    setDeleteLoading(true);

    try {
      const response = await fetch(`${environment.apiUrl}/ai/delete-result/`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          emr_type_id: id,
          key: deleteItem.key,
          value: deleteItem.value
        })
      });

      const data = await response.json();

      if (response.ok) {
        // Refresh the results after successful deletion
        await fetchResults();
        
        // Refresh EMR type data
        const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (updatedResponse.ok) {
          const updatedData = await updatedResponse.json();
          setEmrType(updatedData);
        }
        
        setShowDeleteConfirm(false);
        setDeleteItem(null);
        setShowDeleteSuccess(true);
        setTimeout(() => setShowDeleteSuccess(false), 3000); // Hide after 3 seconds
      } else {
        console.error('Delete failed:', data);
        alert(data.message || 'Failed to delete item');
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setDeleteItem(null);
  };

  const handleFinalize = async () => {
    setFinalizeError("");
    setFinalizeLoading(true);
    try {
      const response = await fetch(`${environment.apiUrl}/emr-types/${id}/finalize`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
      });
      
      if (response.ok) {
        // Refresh the EMR type data to get updated status
        const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (updatedResponse.ok) {
          const updatedData = await updatedResponse.json();
          setEmrType(updatedData);
        }
      } else {
        const data = await response.json().catch(() => ({}));
        console.log("Finalize Error:", data);
        const errorMessage = data.detail || data.error || "Failed to finalize EMR type.";
        setFinalizeError(errorMessage);
        setShowFinalizeErrorModal(true);
      }
    } catch (err) {
      setFinalizeError("Network error");
      setShowFinalizeErrorModal(true);
    } finally {
      setFinalizeLoading(false);
    }
  };

  const handleSaveInstruction = async () => {
    setSavingInstruction(true);
    setSaveError("");
    try {
      const formData = new FormData();
      formData.append("instructions", instruction);
      
      const response = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body: formData,
      });
      if (response.ok) {
        setOriginalInstruction(instruction);
        
        // Refresh EMR type data to get updated status
        const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (updatedResponse.ok) {
          const updatedData = await updatedResponse.json();
          setEmrType(updatedData);
        }
      } else {
        const data = await response.json().catch(() => ({}));
        setSaveError(data.detail || "Failed to save instructions.");
      }
    } catch (err) {
      setSaveError("Network error");
    } finally {
      setSavingInstruction(false);
    }
  };

  // Function to open instruction modal
  const openInstructionModal = (index, key, currentInstructions, value) => {
    setEditingIndex(index);
    setEditingKey(key);
    setEditingInstruction(currentInstructions || "");
    setEditingValue(value || "");
    setShowInstructionModal(true);
  };

  // Function to filter analysis results
  const filteredAnalysisResults = analysisResults && Array.isArray(analysisResults) ? analysisResults.filter(item => {
    // Text filter
    if (filterText) {
      const searchText = filterText.toLowerCase();
      const matchesText = (
        item.key?.toLowerCase().includes(searchText) ||
        item.value?.toLowerCase().includes(searchText) ||
        item.instructions?.toLowerCase().includes(searchText) ||
        item.status?.toLowerCase().includes(searchText)
      );
      if (!matchesText) return false;
    }
    
    // Status filter
    if (statusFilter) {
      const currentStatus = (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase();
      if (currentStatus !== statusFilter.toLowerCase()) return false;
    }
    
    return true;
  }) : [];
  
  // Function to handle status editing
  const handleStatusClick = (index) => {
    setEditingStatusIndex(editingStatusIndex === index ? null : index);
  };
  
  // Function to select status option
  const selectStatus = async (index, newStatus) => {
    try {
      const item = filteredAnalysisResults[index];
      const response = await fetch(`${environment.apiUrl}/emr-types/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          key: item.key,
          status: newStatus
        }),
      });
      
      if (response.ok) {
        // Refresh the analysis results to get updated data
        const getResponse = await fetch(`${environment.apiUrl}/emr-types/${id}/results`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (getResponse.ok) {
          const updatedData = await getResponse.json();
          setAnalysisResults(updatedData);
          console.log(`Status updated successfully for ${item.key} to: ${newStatus}`);
          
          // Show success message
          setShowSuccessMessage(true);
          setTimeout(() => setShowSuccessMessage(false), 3000);
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to update status:", errorData);
      }
    } catch (err) {
      console.error("Network error updating status:", err);
    } finally {
      setEditingStatusIndex(null);
    }
  };

  // Handle row selection
  const handleRowSelect = (index) => {
    const newSelectedRows = new Set(selectedRows);
    if (newSelectedRows.has(index)) {
      newSelectedRows.delete(index);
    } else {
      newSelectedRows.add(index);
    }
    setSelectedRows(newSelectedRows);
    setSelectAll(newSelectedRows.size === filteredAnalysisResults.length);
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRows(new Set());
      setSelectAll(false);
    } else {
      const allIndices = new Set(filteredAnalysisResults.map((_, index) => index));
      setSelectedRows(allIndices);
      setSelectAll(true);
    }
  };

  // Bulk update status
  const handleBulkStatusUpdate = async (newStatus) => {
    try {
      const selectedItems = Array.from(selectedRows).map(index => filteredAnalysisResults[index]);
      
      // Update each selected item
      for (const item of selectedItems) {
        const response = await fetch(`${environment.apiUrl}/emr-types/${id}/status`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            key: item.key,
            status: newStatus
          }),
        });
      }
      
      // Refresh the analysis results to get updated data
      const getResponse = await fetch(`${environment.apiUrl}/emr-types/${id}/results`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      
              if (getResponse.ok) {
          const updatedData = await getResponse.json();
          setAnalysisResults(updatedData);
          
          // Show success message
          setShowSuccessMessage(true);
          setTimeout(() => setShowSuccessMessage(false), 3000);
        }
      
      // Clear selection after bulk update
      setSelectedRows(new Set());
      setSelectAll(false);
      console.log(`Bulk status update completed for ${selectedItems.length} items to: ${newStatus}`);
    } catch (err) {
      console.error("Network error updating bulk status:", err);
    }
  };
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Don't close if clicking on the status button itself
      if (event.target.closest('.status-button')) {
        return;
      }
      
      // Don't close if clicking on the status filter button itself
      if (event.target.closest('.status-filter-button')) {
        return;
      }
      
      if (editingStatusIndex !== null) {
        setEditingStatusIndex(null);
      }
      
      if (statusDropdownOpen) {
        setStatusDropdownOpen(false);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [editingStatusIndex, statusDropdownOpen]);
  


  // Function to save instruction from modal
  const saveModalInstruction = async () => {
    setSavingModalInstruction(true);
    try {
      const response = await fetch(`${environment.apiUrl}/emr-types/${id}/instructions`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          key: editingKey,
          value: editingValue,
          instructions: editingInstruction
        }),
      });
      
      if (response.ok) {
        // Auto-call GET to refresh instructions
        const getResponse = await fetch(`${environment.apiUrl}/emr-types/${id}/results?instructions_only=true`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (getResponse.ok) {
          const updatedData = await getResponse.json();
          // Update the analysis results with new instructions
          const updatedResults = analysisResults.map(result => {
            const updated = updatedData.find(item => item.key === result.key && item.value === result.value);
            return updated ? { ...result, instructions: updated.instructions } : result;
          });
          setAnalysisResults(updatedResults);
        }
        
        // Refresh EMR type data to get updated status
        const updatedResponse = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        
        if (updatedResponse.ok) {
          const updatedData = await updatedResponse.json();
          setEmrType(updatedData);
        }
        
        // Close the modal
        setShowInstructionModal(false);
        setEditingInstruction("");
        setEditingIndex(null);
        setEditingKey("");
        setEditingValue("");
      } else {
        console.error("Failed to save instructions");
      }
    } catch (err) {
      console.error("Error saving instructions:", err);
    } finally {
      setSavingModalInstruction(false);
    }
  };

  if (loading) {
    return <div className="text-center text-slate-500 py-12">Loading EMR type...</div>;
  }
  if (error) {
    return <div className="text-center text-red-500 py-12">{typeof error === 'string' ? error : JSON.stringify(error)}</div>;
  }
  if (!emrType) {
    return <div className="text-center text-slate-500 py-12">EMR type not found.</div>;
  }

  return (
    <div className="flex flex-col md:flex-row w-full max-w-7xl mx-auto p-6 mt-6">
      <div className="flex-1 min-w-0">
        <button
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon className="w-5 h-5" /> Back
        </button>
        <div className="mb-6 relative">
          {/* Status and Buttons - Absolutely positioned in top-right */}
          <div className="absolute -top-12 right-0 flex items-center gap-4 z-10">
            {/* Status Badge - Left */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${
                  (emrType.status || '').toLowerCase() === 'draft' ? 'bg-gray-500' :
                  (emrType.status || '').toLowerCase() === 'analyzed' ? 'bg-blue-500' :
                  (emrType.status || '').toLowerCase() === 'generated' ? 'bg-purple-500' :
                  (emrType.status || '').toLowerCase() === 'active' ? 'bg-green-500' :
                  'bg-slate-400'
                }`}></div>
                <span className="text-xs font-medium text-slate-700">Status</span>
              </div>
              <div className={`px-2 py-0.5 rounded-full text-xs font-semibold shadow-sm ${
                (emrType.status || '').toLowerCase() === 'draft' ? 'bg-gray-100 text-gray-700 border border-gray-300' :
                (emrType.status || '').toLowerCase() === 'analyzed' ? 'bg-blue-100 text-blue-700 border border-blue-300' :
                (emrType.status || '').toLowerCase() === 'generated' ? 'bg-purple-100 text-purple-700 border border-purple-300' :
                (emrType.status || '').toLowerCase() === 'active' ? 'bg-green-100 text-green-700 border border-green-300' :
                'bg-slate-100 text-slate-700 border border-slate-300'
              }`}>
                {(emrType.status || 'draft').charAt(0).toUpperCase() + (emrType.status || 'draft').slice(1).toLowerCase()}
              </div>
            </div>
            
            {/* Analyze Button - Middle */}
            <button
              className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold disabled:opacity-60"
              onClick={handleAnalyze}
              disabled={analyzeLoading}
            >
              {analyzeLoading ? "Analyzing..." : "Analyze"}
            </button>
            
            {/* Generate Response Button - Right */}
            <button
              className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold disabled:opacity-60"
              onClick={handleGenerateResponse}
              disabled={loadingReport}
            >
              {loadingReport ? "Generating..." : "Generate Response"}
            </button>
            
            {/* Finalized Button - New */}
            <button
              className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold disabled:opacity-60"
              onClick={handleFinalize}
              disabled={finalizeLoading}
            >
              {finalizeLoading ? "Finalizing..." : "Finalized"}
            </button>
          </div>
          
          <h2 className="text-2xl font-bold text-slate-800 mb-4">EMR Type Details</h2>
        </div>
        
        {/* Details row: Name, Session Type, Documentation Methods */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-2">
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Name</div>
            <div className="text-lg font-semibold text-slate-900">{emrType.name}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Session Type</div>
            <div className="text-base text-slate-800">{emrType.session_type || <span className="text-slate-400">—</span>}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Documentation Methods</div>
            <div className="text-base text-slate-800 whitespace-pre-line">{emrType.documentation_methods || <span className="text-slate-400">—</span>}</div>
          </div>
        </div>
        {/* Files and timestamps row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Files</div>
            {emrType.files && emrType.files.length > 0 ? (
              <div className="flex flex-col gap-2 mt-1">
                {emrType.files.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded text-sm">
                    <PaperClipIcon className="w-4 h-4" />
                    <span className="truncate max-w-xs">{file.filename || file.name || `File ${idx + 1}`}</span>
                    {file.url && (
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 underline text-blue-600 hover:text-blue-800"
                      >
                        Download
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-slate-400 text-sm">No files</div>
            )}
          </div>
          <div className="flex gap-8 text-xs text-slate-500 mt-2 md:mt-0">
            <div>
              <span className="font-semibold">Created:</span> {emrType.created_at ? new Date(emrType.created_at).toLocaleString() : "—"}
            </div>
            <div>
              <span className="font-semibold">Updated:</span> {emrType.updated_at ? new Date(emrType.updated_at).toLocaleString() : "—"}
            </div>
          </div>
        </div>
        
        {/* Main content: Analysis Results only */}
        <div className="flex flex-col h-full max-w-4xl">
          {analyzeError && (
            <div className="text-red-600 text-sm mb-4">{typeof analyzeError === 'string' ? analyzeError : JSON.stringify(analyzeError)}</div>
          )}
          {loadingResults && (
            <div className="text-slate-500 text-sm mb-4">Loading results...</div>
          )}
          
          {/* Progress Bar Section */}
          {analyzeProgress && (!analyzeError || !isBlockingError) && userStartedAnalysis && (
            <div className="mb-6 mt-8">
              {/* Progress Bar */}
              <div className="w-full bg-blue-200 rounded-full h-12 mb-3 border-2 border-blue-300 shadow-inner p-2 flex items-center">
                <div 
                  className="h-8 rounded-full transition-all duration-300 ease-out relative"
                  style={{
                    width: `${analyzeProgress.progress}%`,
                    background: `linear-gradient(90deg, hsl(220, 80%, 60%) 0%, hsl(220, 70%, 40%) 50%, hsl(220, 60%, 30%) 100%)`
                  }}
                >
                  {/* Much bigger dark blue indicator on the right edge */}
                  <div 
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-blue-700 rounded-full shadow-sm"
                    style={{ right: analyzeProgress.progress === 100 ? '0px' : '-10px' }}
                  ></div>
                </div>
              </div>
              
              {/* Progress Message */}
              <div className="text-sm text-slate-600 text-center">
                {analyzeProgress.message}
              </div>
            </div>
          )}
          
          {/* Analysis Results Section - Only show when chunks are not available */}
          {analysisResults && Array.isArray(analysisResults) && !chunkResponse && (
                          <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4">
                    <h3 className="text-lg font-semibold text-slate-700">Analysis Results</h3>
                    {selectedRows.size > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-600 bg-slate-100 px-2 py-1 rounded">
                          {selectedRows.size} selected
                        </span>
                        <button
                          onClick={() => handleBulkStatusUpdate('confirmed')}
                          className="px-3 py-1 text-xs bg-purple-100 text-purple-800 border border-purple-300 rounded-lg hover:bg-purple-200 transition-colors font-medium"
                        >
                          Mark Confirmed
                        </button>
                        <button
                          onClick={() => handleBulkStatusUpdate('ignore')}
                          className="px-3 py-1 text-xs bg-gray-100 text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                          Mark Ignore
                        </button>
                      </div>
                    )}
                  </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Filter results..."
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                      className="pl-8 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <svg className="absolute left-2.5 top-2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  {filterText && (
                    <button
                      onClick={() => setFilterText("")}
                      className="text-slate-400 hover:text-slate-600 p-1"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  )}
                  <div className="relative">
                    <button
                      onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
                      className={`status-filter-button pl-2 pr-2 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer w-20 flex items-center justify-between ${
                        statusFilter === 'found' ? 'bg-green-50 border-green-300 hover:bg-green-100' :
                        statusFilter === 'not found' ? 'bg-red-50 border-red-300 hover:bg-red-100' :
                        statusFilter === 'ignore' ? 'bg-gray-50 border-gray-300 hover:bg-gray-100' :
                        statusFilter === 'confirmed' ? 'bg-purple-50 border-purple-300 hover:bg-purple-100' :
                        'bg-slate-50 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <span className={`truncate flex-1 mr-1 text-left ${
                        statusFilter === 'found' ? 'text-green-800' :
                        statusFilter === 'not found' ? 'text-red-800' :
                        statusFilter === 'ignore' ? 'text-gray-800' :
                        statusFilter === 'confirmed' ? 'text-purple-800' :
                        'text-slate-700'
                      }`}>
                        {statusFilter === 'found' ? 'Found' :
                         statusFilter === 'not found' ? 'Not Found' :
                         statusFilter === 'ignore' ? 'Ignore' :
                         statusFilter === 'confirmed' ? 'Confirmed' :
                         'All'}
                      </span>
                      <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {statusDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 min-w-32">
                        <div className="py-1">
                          <button
                            onClick={() => { setStatusFilter(""); setStatusDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                              !statusFilter ? 'bg-blue-50' : ''
                            }`}
                          >
                            All
                          </button>
                          <button
                            onClick={() => { setStatusFilter("found"); setStatusDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                              statusFilter === 'found' ? 'bg-green-50' : ''
                            }`}
                          >
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            Found
                          </button>
                          <button
                            onClick={() => { setStatusFilter("not found"); setStatusDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                              statusFilter === 'not found' ? 'bg-red-50' : ''
                            }`}
                          >
                            <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></span>
                            <span className="whitespace-nowrap">Not Found</span>
                          </button>
                          <button
                            onClick={() => { setStatusFilter("ignore"); setStatusDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                              statusFilter === 'ignore' ? 'bg-gray-50' : ''
                            }`}
                          >
                            <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                            Ignore
                          </button>
                          <button
                            onClick={() => { setStatusFilter("confirmed"); setStatusDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                              statusFilter === 'confirmed' ? 'bg-purple-50' : ''
                            }`}
                          >
                            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                            Confirmed
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
                            {/* Success Message */}
        {showSuccessMessage && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-sm font-medium text-green-700">Status updated successfully!</span>
          </div>
        )}
        
        <div className="bg-white border border-slate-200 rounded-lg">
                  <table className="w-full divide-y divide-slate-200 border-r border-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider w-12">
                          <input
                            type="checkbox"
                            checked={selectAll}
                            onChange={handleSelectAll}
                            className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                          />
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider" style={{ width: '40px' }}>
                          
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-1/6">
                          Key
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-1/3">
                          Value
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-1/6">
                          Label
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider" style={{ width: '40px' }}>
                          Instructions
                        </th>
                                                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-32">
                           Status
                          </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                                              {filteredAnalysisResults.map((item, index) => (
                          <tr key={index} className={`hover:bg-slate-50 ${editingStatusIndex === index ? 'relative z-30' : ''}`}>
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={selectedRows.has(index)}
                              onChange={() => handleRowSelect(index)}
                              className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                            />
                          </td>
                                                <td className="px-4 py-3 text-center">
                        <button
                          className="p-1 text-red-400 hover:text-red-600 transition-colors"
                          onClick={() => handleDeleteClick(item)}
                          title="Delete row"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900 align-middle">
                            {typeof item.key === 'string' ? item.key.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ') : 
                             typeof item.key === 'object' ? JSON.stringify(item.key) : 
                             String(item.key || '')}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700 align-middle">
                            <div className="break-words leading-tight">
                              {typeof item.value === 'string' ? item.value : 
                               typeof item.value === 'object' ? JSON.stringify(item.value) : 
                               String(item.value || '')}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700 align-middle">
                            <div className="text-slate-500 italic">
                              {typeof item.label === 'string' ? item.label : ""}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700 align-middle">
                            <div className="flex justify-center">
                              <button
                                className={`p-2 rounded-lg transition-colors ${
                                  item.instructions 
                                    ? 'text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100' 
                                    : 'text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100'
                                }`}
                                onClick={() => openInstructionModal(index, item.key, item.instructions, item.value)}
                                title={item.instructions ? "Edit instructions" : "Add instructions"}
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm">
                            <div className="relative z-20">
                              <button
                                onClick={() => handleStatusClick(index)}
                                className={`status-button inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity max-w-20 ${
                                  (item.status || '').toLowerCase() === 'found' ? 'bg-green-100 text-green-800 border border-green-300' :
                                  (item.status || '').toLowerCase() === 'not found' ? 'bg-red-100 text-red-800 border border-red-300' :
                                  (item.status || '').toLowerCase() === 'ignore' ? 'bg-gray-100 text-gray-800 border border-gray-300' :
                                  (item.status || '').toLowerCase() === 'confirmed' ? 'bg-purple-100 text-purple-800 border border-purple-300' :
                                  'bg-gray-100 text-gray-800 border border-gray-300'
                                }`}
                                title={(item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase() === 'not found' ? 'Not Found' : 
                               (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase() === 'confirmed' ? 'Confirmed' :
                               (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).charAt(0).toUpperCase() + (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).slice(1).toLowerCase()}
                              >
                                <span className="truncate">
                                  {(item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase() === 'not found' ? 'Not F...' : 
                                 (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase() === 'confirmed' ? 'Conf...' :
                                 (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).charAt(0).toUpperCase() + (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).slice(1).toLowerCase()}
                                </span>
                                <svg className="ml-1 w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </button>
                              
                              {/* Dropdown Menu */}
                              {editingStatusIndex === index && (
                                <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-[9999] min-w-32">
                                  <div className="py-1">
                                    <button
                                      onClick={() => selectStatus(index, 'found')}
                                      className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                                        (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase() === 'found' ? 'bg-green-50' : ''
                                      }`}
                                    >
                                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                      Found
                                    </button>
                                    <button
                                      onClick={() => selectStatus(index, 'not found')}
                                      className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                                        (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase() === 'not found' ? 'bg-red-50' : ''
                                      }`}
                                    >
                                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                      Not Found
                                    </button>
                                    <button
                                      onClick={() => selectStatus(index, 'ignore')}
                                      className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                                        (item.status || (item.value && item.value !== 'Empty' ? 'found' : 'not found')).toLowerCase() === 'ignore' ? 'bg-gray-50' : ''
                                      }`}
                                    >
                                      <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                                      Ignore
                                    </button>
                                    <button
                                      onClick={() => selectStatus(index, 'confirmed')}
                                      className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                                        (item.status || '').toLowerCase() === 'confirmed' ? 'bg-purple-50' : ''
                                      }`}
                                    >
                                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                                      Confirmed
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
              </div>
            </div>
          )}
          
          {loadingResults && (
            <div className="text-slate-500 text-sm mb-4">Loading results...</div>
          )}
          
          {/* Chunk Response Dropdown Section - Main Content Area */}
          {chunkResponse && chunkResponse.all_chunks && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <label className="block text-lg font-semibold text-slate-700">
                  Select Response ({chunkResponse.chunks_available} available):
                </label>
              </div>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 relative" ref={dropdownRef}>
                  <div
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg text-base bg-white cursor-pointer flex items-center justify-between"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  >
                    <span className={selectedChunks.size > 0 ? "text-slate-900" : "text-slate-500"}>
                      {selectedChunks.size > 0 
                        ? `${selectedChunks.size} response${selectedChunks.size > 1 ? 's' : ''} selected` 
                        : "Select responses..."}
                    </span>
                    <svg className={`w-5 h-5 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  
                  {dropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                      {chunkResponse.all_chunks.map((chunk) => {
                        // Format the response data for display
                        const formattedData = chunk.response
                          .split('\n')
                          .filter(line => line.trim())
                          .map(line => {
                            const [key, ...valueParts] = line.split(':');
                            if (key && valueParts.length > 0) {
                              const value = valueParts.join(':').trim();
                              return `${key.trim()}: ${value}`;
                            }
                            return line.trim();
                          })
                          .join(' | ');
                        
                        // Truncate if too long
                        const displayText = formattedData.length > 80 
                          ? formattedData.substring(0, 80) + '...' 
                          : formattedData;
                        
                        const isSelected = selectedChunks.has(chunk.chunk_index);
                        return (
                          <div
                            key={chunk.chunk_index}
                            className={`px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 ${isSelected ? 'bg-blue-50' : ''}`}
                            onClick={() => {
                              const newSelected = new Set(selectedChunks);
                              if (isSelected) {
                                newSelected.delete(chunk.chunk_index);
                              } else {
                                newSelected.add(chunk.chunk_index);
                              }
                              setSelectedChunks(newSelected);
                            }}
                            title={formattedData} // Full data on hover
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}} // Handled by onClick
                                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <div className="flex-1">
                                <div className="font-medium text-slate-900 mb-1">
                                  Response {chunk.chunk_number}
                                </div>
                                <div className="text-sm text-slate-600">
                                  {displayText}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                
                <button
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-base font-semibold disabled:opacity-60"
                  onClick={handleConfirmChunk}
                  disabled={selectedChunks.size === 0 || confirmLoading}
                >
                  {confirmLoading ? "Confirming..." : "Confirm"}
                </button>
              </div>
              
              {confirmError && (
                <div className="text-red-600 text-sm mb-4">{typeof confirmError === 'string' ? confirmError : JSON.stringify(confirmError)}</div>
              )}
              
              {selectedChunks.size > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">
                  <div className="text-base font-medium text-slate-700 mb-3">
                    Selected Responses Preview ({selectedChunks.size} selected):
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {Array.from(selectedChunks).map((chunkIndex) => {
                      const chunk = chunkResponse.all_chunks.find(c => c.chunk_index === chunkIndex);
                      if (!chunk) return null;
                      return (
                        <div key={chunkIndex} className="border-l-4 border-blue-500 pl-3">
                          <div className="font-medium text-slate-800 mb-1">
                            Response {chunk.chunk_number}:
                          </div>
                          <div className="text-slate-700 whitespace-pre-wrap break-words text-sm">
                            {typeof chunk.response === 'string' ? chunk.response : 
                             typeof chunk.response === 'object' ? JSON.stringify(chunk.response) : 
                             String(chunk.response || '')}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Reports section OUTSIDE the main content box, on the far right, now in a box */}
      <div className="w-full md:w-96 flex flex-col ml-0 md:ml-12 mt-12 md:mt-0">
        <div className="mb-2">
          <label className="block text-lg font-semibold text-slate-700">Response</label>
        </div>
        <div className="flex flex-col border border-slate-300 rounded-lg p-4 h-full">
          <div className="flex-1 min-h-[8rem] max-h-[600px] overflow-y-auto">
            {report && report !== "No Response generated yet." ? (
              (() => {
                try {
                  let jsonData;
                  if (typeof report === 'string') {
                    // Clean the string and try to parse it
                    const cleanedReport = report.trim();
                    if (cleanedReport.startsWith('```json')) {
                      // Remove markdown code block formatting
                      const jsonContent = cleanedReport.replace(/```json\n?/, '').replace(/```$/, '').trim();
                      jsonData = JSON.parse(jsonContent);
                    } else {
                      jsonData = JSON.parse(cleanedReport);
                    }
                  } else {
                    jsonData = report;
                  }
                  
                  return (
                    <ReactJson
                      src={jsonData}
                      theme="rjv-default"
                      style={{
                        backgroundColor: 'transparent',
                        fontSize: '14px',
                        fontFamily: 'monospace'
                      }}
                      displayDataTypes={false}
                      displayObjectSize={false}
                      enableClipboard={true}
                      name={null}
                      collapsed={1}
                      collapseStringsAfterLength={50}
                    />
                  );
                } catch (error) {
                  console.error('JSON parsing error:', error);
                  return (
                    <div className="text-slate-700 whitespace-pre-wrap break-words">
                      {typeof report === 'string' ? report : JSON.stringify(report)}
                    </div>
                  );
                }
              })()
            ) : (
              <div className="text-slate-500 text-center py-8">
                No Response generated yet.
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Error Modal Popup */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-red-800">Unable to Generate Response</h3>
              </div>
              <button
                onClick={() => setShowErrorModal(false)}
                className="text-red-400 hover:text-red-600 p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <p className="text-red-700 font-medium mb-6">{typeof reportError === 'string' ? reportError : JSON.stringify(reportError)}</p>
            
            <div className="flex justify-end">
              <button
                onClick={() => setShowErrorModal(false)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Finalize Error Modal Popup */}
      {showFinalizeErrorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-red-800">Unable to Finalize EMR Type</h3>
              </div>
              <button
                onClick={() => setShowFinalizeErrorModal(false)}
                className="text-red-400 hover:text-red-600 p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <p className="text-red-700 font-medium mb-6">{typeof finalizeError === 'string' ? finalizeError : JSON.stringify(finalizeError)}</p>
            
            <div className="flex justify-end">
              <button
                onClick={() => setShowFinalizeErrorModal(false)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Instruction Modal */}
      {showInstructionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800">Edit Instructions</h2>
              <button
                onClick={() => {
                  setShowInstructionModal(false);
                  setEditingInstruction("");
                  setEditingIndex(null);
                  setEditingKey("");
                  setEditingValue("");
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Instructions for: <span className="font-semibold">{editingKey}</span>
              </label>
              <textarea
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                placeholder="Enter instructions for this field..."
                rows="12"
                value={editingInstruction}
                onChange={(e) => setEditingInstruction(e.target.value)}
                style={{ '--tw-placeholder-color': '#9CA3AF' }}
              />
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowInstructionModal(false);
                  setEditingInstruction("");
                  setEditingIndex(null);
                  setEditingKey("");
                  setEditingValue("");
                }}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveModalInstruction}
                disabled={savingModalInstruction}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {savingModalInstruction ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Save
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800">Confirm Delete</h2>
              <button
                onClick={handleDeleteCancel}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-slate-700 mb-2">Are you sure you want to delete this item?</p>
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-sm text-slate-600">
                  <span className="font-medium">Key:</span> {deleteItem?.key}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="font-medium">Value:</span> {deleteItem?.value}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={handleDeleteCancel}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Success Notification */}
      {showDeleteSuccess && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2 animate-in slide-in-from-top-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-medium">Item deleted successfully!</span>
        </div>
      )}
    </div>
  );
};

export default EMRTypeDetails; 