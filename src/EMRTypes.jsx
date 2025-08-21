import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { environment } from "./environment";
import { getToken } from "./App";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  DocumentIcon,
  XMarkIcon,
  PaperClipIcon,
} from "@heroicons/react/24/outline";

const EMRTypes = () => {
  const [emrTypes, setEmrTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmrType, setSelectedEmrType] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    session_type: "",
    documentation_methods: "",
    files: [],
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();
  // Add state for delete confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [emrTypeToDelete, setEmrTypeToDelete] = useState(null);
  // Add keptFiles state for edit mode
  const [keptFiles, setKeptFiles] = useState([]);
  // Add originalFiles state to track what files were there initially
  const [originalFiles, setOriginalFiles] = useState([]);

  // Tab state
  const [activeTab, setActiveTab] = useState("types");

  // EMR Fields state
  const [emrFields, setEmrFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(false);
  const [fieldsError, setFieldsError] = useState("");
  const [showAddFieldModal, setShowAddFieldModal] = useState(false);
  const [showEditFieldModal, setShowEditFieldModal] = useState(false);
  const [selectedField, setSelectedField] = useState(null);
  const [fieldForm, setFieldForm] = useState({ 
    name: "", 
    type: "text",
    analyzable: "for_analyzing",
    api_name: ""
  });
  const [fieldFormLoading, setFieldFormLoading] = useState(false);
  const [fieldFormError, setFieldFormError] = useState("");
  const [showDeleteFieldModal, setShowDeleteFieldModal] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState(null);

  const fieldTypes = [
    { value: "text", label: "Text", color: "bg-blue-100 text-blue-800" },
    { value: "date", label: "Date", color: "bg-green-100 text-green-800" },
    { value: "textarea", label: "Text Area", color: "bg-purple-100 text-purple-800" },
    { value: "object", label: "Object", color: "bg-orange-100 text-orange-800" },
    { value: "list", label: "List", color: "bg-yellow-100 text-yellow-800" },
    { value: "signature", label: "Signature", color: "bg-gray-100 text-gray-800" }
  ];

  const analyzableOptions = [
    { value: "not_for_analyzing", label: "Not For Analyzing", color: "bg-gray-100 text-gray-800" },
    { value: "for_analyzing", label: "For Analyzing", color: "bg-green-100 text-green-800" }
  ];

  // Fetch EMR Types
  const fetchEmrTypes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${environment.apiUrl}/emr-types/`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setEmrTypes(data);
      } else {
        setError("Failed to fetch EMR types");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch EMR Fields
  const fetchEmrFields = async () => {
    setLoadingFields(true);
    setFieldsError("");
    try {
      const response = await fetch(`${environment.apiUrl}/emr-types-fields/`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setEmrFields(data);
      } else {
        setFieldsError("Failed to fetch EMR fields");
      }
    } catch (err) {
      setFieldsError("Network error");
    } finally {
      setLoadingFields(false);
    }
  };

  useEffect(() => {
    fetchEmrTypes();
  }, []);

  useEffect(() => {
    if (activeTab === "fields") {
      fetchEmrFields();
    }
  }, [activeTab]);

  // Handle file input change
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      files: [...prev.files, ...files]
    }));
    // Reset the file input so user can add the same file again if needed
    e.target.value = null;
  };

  // Remove file from form
  const removeFile = (index) => {
    setFormData(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
  };

  // Remove existing file from EMR type
  const removeExistingFile = async (emrTypeId, fileIndex) => {
    try {
      const emrType = emrTypes.find(et => et.id === emrTypeId);
      if (!emrType || !emrType.files) return;

      const updatedFiles = emrType.files.filter((_, i) => i !== fileIndex);
      
      const response = await fetch(`${environment.apiUrl}/emr-types/${emrTypeId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: emrType.name,
          session_type: emrType.session_type,
          documentation_methods: emrType.documentation_methods,
          files: updatedFiles
        }),
      });

      if (response.ok) {
        fetchEmrTypes(); // Refresh the list
      } else {
        setError("Failed to remove file");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  // Create EMR Type
  const handleCreate = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("session_type", formData.session_type);
      formDataToSend.append("documentation_methods", formData.documentation_methods);
      
      // For create
      if (formData.files.length > 0) {
        formData.files.forEach((file, index) => {
          formDataToSend.append(`files`, file);
        });
      }

      const response = await fetch(`${environment.apiUrl}/emr-types/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        setShowCreateModal(false);
        setFormData({ name: "", session_type: "", documentation_methods: "", files: [] });
        fetchEmrTypes();
      } else {
        const data = await response.json();
        setFormError(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }
    } catch (err) {
      setFormError("Network error");
    } finally {
      setFormLoading(false);
    }
  };

  // Edit EMR Type
  const handleEdit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("session_type", formData.session_type);
      formDataToSend.append("documentation_methods", formData.documentation_methods);
      
      // Check if any files were removed by comparing keptFiles with originalFiles
      const filesWereRemoved = keptFiles.length < originalFiles.length;
      
      // Only send clear_files: true if files were actually removed
      if (filesWereRemoved) {
        formDataToSend.append("clear_files", "true");
      }
      
      // Only send new files if user added them
      if (formData.files.length > 0) {
        formData.files.forEach((file) => {
          formDataToSend.append("files", file);
        });
      }

      const response = await fetch(`${environment.apiUrl}/emr-types/${selectedEmrType.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        setShowEditModal(false);
        setSelectedEmrType(null);
        setFormData({ name: "", session_type: "", documentation_methods: "", files: [] });
        setKeptFiles([]);
        setOriginalFiles([]);
        fetchEmrTypes();
      } else {
        const data = await response.json();
        setFormError(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }
    } catch (err) {
      setFormError("Network error");
    } finally {
      setFormLoading(false);
    }
  };

  // Delete EMR Type
  const handleDelete = async () => {
    if (!emrTypeToDelete) return;
    try {
      const response = await fetch(`${environment.apiUrl}/emr-types/${emrTypeToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      if (response.ok) {
        fetchEmrTypes();
      } else {
        setError("Failed to delete EMR type");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setShowDeleteModal(false);
      setEmrTypeToDelete(null);
    }
  };

  // Open edit modal
  const openEditModal = (emrType) => {
    setSelectedEmrType(emrType);
    setFormData({
      name: emrType.name,
      session_type: emrType.session_type || "",
      documentation_methods: emrType.documentation_methods || "",
      files: [],
    });
    const files = emrType.files ? [...emrType.files] : [];
    setKeptFiles(files);
    setOriginalFiles(files); // Store original files to compare later
    setShowEditModal(true);
  };

  // Remove file from keptFiles (frontend only)
  const removeKeptFile = (index) => {
    setKeptFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Reset form
  const resetForm = () => {
    setFormData({ name: "", session_type: "", documentation_methods: "", files: [] });
    setFormError("");
    setKeptFiles([]);
    setOriginalFiles([]);
    setFieldForm({ name: "", type: "text", analyzable: "for_analyzing", api_name: "" });
  };

  // Field management functions
  const openAddFieldModal = () => {
    setFieldForm({ name: "", type: "text", analyzable: "for_analyzing", api_name: "" });
    setFieldFormError("");
    setShowAddFieldModal(true);
  };

  const openEditFieldModal = (field) => {
    setSelectedField(field);
    setFieldForm({ 
      name: field.name, 
      type: field.type,
      analyzable: field.analyzable || "not_for_analyzing",
      api_name: field.api_name || ""
    });
    setFieldFormError("");
    setShowEditFieldModal(true);
  };

  const openDeleteFieldModal = (field) => {
    setFieldToDelete(field);
    setShowDeleteFieldModal(true);
  };

  const handleCreateField = async (e) => {
    e.preventDefault();
    setFieldFormLoading(true);
    setFieldFormError("");

    try {
      // Don't send api_name since it's system managed
      const { api_name, ...fieldDataToSend } = fieldForm;
      
      const response = await fetch(`${environment.apiUrl}/emr-types-fields/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(fieldDataToSend),
      });

      if (response.ok) {
        setShowAddFieldModal(false);
        setFieldForm({ name: "", type: "text", analyzable: "for_analyzing", api_name: "" });
        fetchEmrFields();
      } else {
        const data = await response.json().catch(() => ({}));
        setFieldFormError(data.detail || "Failed to create field.");
      }
    } catch (err) {
      setFieldFormError("Network error");
    } finally {
      setFieldFormLoading(false);
    }
  };

  const handleUpdateField = async (e) => {
    e.preventDefault();
    setFieldFormLoading(true);
    setFieldFormError("");

    try {
      // Don't send api_name since it's system managed
      const { api_name, ...fieldDataToSend } = fieldForm;
      
      const response = await fetch(`${environment.apiUrl}/emr-types-fields/${selectedField.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(fieldDataToSend),
      });

      if (response.ok) {
        setShowEditFieldModal(false);
        setSelectedField(null);
        setFieldForm({ name: "", type: "text", analyzable: "for_analyzing", api_name: "" });
        fetchEmrFields();
      } else {
        const data = await response.json().catch(() => ({}));
        setFieldFormError(data.detail || "Failed to update field.");
      }
    } catch (err) {
      setFieldFormError("Network error");
    } finally {
      setFieldFormLoading(false);
    }
  };

  const handleDeleteField = async () => {
    if (!fieldToDelete) return;
    
    try {
      const response = await fetch(`${environment.apiUrl}/emr-types-fields/${fieldToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (response.ok) {
        setShowDeleteFieldModal(false);
        setFieldToDelete(null);
        fetchEmrFields();
      } else {
        setFieldsError("Failed to delete field");
      }
    } catch (err) {
      setFieldsError("Network error");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-slate-600">Loading EMR types...</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header with Tab Navigation */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex border-b border-slate-200">
          <button
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === "types"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
            onClick={() => setActiveTab("types")}
          >
            EMR Types
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === "fields"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
            onClick={() => setActiveTab("fields")}
          >
            EMR Type Fields
          </button>
        </div>
        {activeTab === "types" && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="w-5 h-5" />
            Add EMR Type
          </button>
        )}
      </div>

      {activeTab === "types" && (
        <>
          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {/* EMR Types List */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            {emrTypes.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <DocumentIcon className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-lg">No EMR types found</p>
                <p className="text-sm">Create your first EMR type to get started</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Session Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Documentation Methods
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Files
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {emrTypes.map((emrType, index) => (
                      <tr
                        key={emrType.id}
                        className={`hover:bg-blue-50 cursor-pointer`}
                        onClick={() => navigate(`/emr-types/${emrType.id}`)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-slate-900">
                            {emrType.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-slate-700">
                            {emrType.session_type || "—"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-700 max-w-xs truncate">
                            {emrType.documentation_methods || "—"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {emrType.files && emrType.files.length > 0 ? (
                              emrType.files.map((file, fileIndex) => (
                                <div key={fileIndex} className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs">
                                  <PaperClipIcon className="w-3 h-3" />
                                  <span className="truncate max-w-20">
                                    {file.filename || file.name || `File ${fileIndex + 1}`}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <span className="text-slate-400 text-sm">No files</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              (emrType.status || '').toLowerCase() === 'draft' ? 'bg-gray-100 text-gray-700 border border-gray-300' :
                              (emrType.status || '').toLowerCase() === 'analyzed' ? 'bg-blue-100 text-blue-700 border border-blue-300' :
                              (emrType.status || '').toLowerCase() === 'generated' ? 'bg-purple-100 text-purple-700 border border-purple-300' :
                              (emrType.status || '').toLowerCase() === 'active' ? 'bg-green-100 text-green-700 border border-green-300' :
                              'bg-slate-100 text-slate-700 border border-slate-300'
                            }`}>
                              {(emrType.status || 'draft').charAt(0).toUpperCase() + (emrType.status || 'draft').slice(1).toLowerCase()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {new Date(emrType.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={e => { e.stopPropagation(); openEditModal(emrType); }}
                              className="text-blue-600 hover:text-blue-900 p-1"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={e => { e.stopPropagation(); setShowDeleteModal(true); setEmrTypeToDelete(emrType); }}
                              className="text-red-600 hover:text-red-900 p-1"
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
        </>
      )}

      {activeTab === "fields" && (
        <div className="w-full">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">EMR Type Fields</h3>
              <p className="text-slate-600">Manage the fields that will be captured for EMR types.</p>
            </div>
            <button
              onClick={openAddFieldModal}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PlusIcon className="w-4 h-4" />
              Add Field
            </button>
          </div>
          
          {fieldsError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {fieldsError}
            </div>
          )}

          {loadingFields ? (
            <div className="text-center py-8 text-slate-500">Loading fields...</div>
          ) : (
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Analyzable
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        API Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Updated
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {emrFields.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                          No fields found. Add your first field to get started.
                        </td>
                      </tr>
                    ) : (
                      emrFields.map((field) => (
                        <tr key={field.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            {field.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              fieldTypes.find(t => t.value === field.type)?.color || 'bg-gray-100 text-gray-800'
                            }`}>
                              {field.type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              analyzableOptions.find(o => o.value === field.analyzable)?.color || 'bg-gray-100 text-gray-800'
                            }`}>
                              {analyzableOptions.find(o => o.value === field.analyzable)?.label || field.analyzable}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                            {field.api_name || "—"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {field.created_at ? new Date(field.created_at).toLocaleDateString() : "—"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {field.updated_at ? new Date(field.updated_at).toLocaleDateString() : "—"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => openEditFieldModal(field)}
                                className="text-blue-600 hover:text-blue-900 p-1"
                              >
                                <PencilIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openDeleteFieldModal(field)}
                                className="text-red-600 hover:text-red-900 p-1"
                              >
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold mb-4">Create EMR Type</h2>
            <form onSubmit={handleCreate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter EMR type name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Session Type
                  </label>
                  <textarea
                    value={formData.session_type}
                    onChange={(e) => setFormData({ ...formData, session_type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter session type"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Documentation Methods
                  </label>
                  <textarea
                    value={formData.documentation_methods}
                    onChange={(e) => setFormData({ ...formData, documentation_methods: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter documentation methods"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Files
                  </label>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {formData.files.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {formData.files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-blue-50 p-2 rounded">
                          <span className="text-sm text-blue-700 truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {formError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {typeof formError === "string" ? formError : JSON.stringify(formError)}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {formLoading ? "Creating..." : "Create"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedEmrType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold mb-4">Edit EMR Type</h2>
            <form onSubmit={handleEdit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter EMR type name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Session Type
                  </label>
                  <textarea
                    value={formData.session_type}
                    onChange={(e) => setFormData({ ...formData, session_type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter session type"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Documentation Methods
                  </label>
                  <textarea
                    value={formData.documentation_methods}
                    onChange={(e) => setFormData({ ...formData, documentation_methods: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter documentation methods"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Current Files
                  </label>
                  {keptFiles && keptFiles.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {keptFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-green-50 p-2 rounded">
                          <span className="text-sm text-green-700 truncate">
                            {file.filename || file.name || `File ${index + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeKeptFile(index)}
                            className="text-green-500 hover:text-green-700"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400 text-sm">No files</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Add New Files
                  </label>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {formData.files.length > 0 && (
                    <div className="flex flex-col gap-2 mt-2">
                      {formData.files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-blue-50 p-2 rounded">
                          <span className="text-sm text-blue-700 truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {formError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {typeof formError === "string" ? formError : JSON.stringify(formError)}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {formLoading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedEmrType(null);
                    resetForm();
                  }}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showDeleteModal && emrTypeToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 text-center">
            <h2 className="text-xl font-bold mb-4 text-red-700">Delete EMR Type</h2>
            <p className="mb-6">Are you sure you want to delete <span className="font-semibold">{emrTypeToDelete.name}</span> and all its files? This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleDelete}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => { setShowDeleteModal(false); setEmrTypeToDelete(null); }}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Field Modal */}
      {showAddFieldModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Add EMR Field</h2>
              <button
                onClick={() => setShowAddFieldModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateField}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fieldForm.name}
                    onChange={(e) => setFieldForm({ ...fieldForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Type *
                  </label>
                  <select
                    required
                    value={fieldForm.type}
                    onChange={(e) => setFieldForm({ ...fieldForm, type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {fieldTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Analyzable
                  </label>
                  <select
                    required
                    value={fieldForm.analyzable}
                    onChange={(e) => setFieldForm({ ...fieldForm, analyzable: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {analyzableOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {fieldFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {fieldFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={fieldFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {fieldFormLoading ? "Creating..." : "Create Field"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddFieldModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Field Modal */}
      {showEditFieldModal && selectedField && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit EMR Field</h2>
              <button
                onClick={() => setShowEditFieldModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateField}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fieldForm.name}
                    onChange={(e) => setFieldForm({ ...fieldForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Type *
                  </label>
                  <select
                    required
                    value={fieldForm.type}
                    onChange={(e) => setFieldForm({ ...fieldForm, type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {fieldTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Analyzable
                  </label>
                  <select
                    required
                    value={fieldForm.analyzable}
                    onChange={(e) => setFieldForm({ ...fieldForm, analyzable: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {analyzableOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {fieldFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {fieldFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={fieldFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {fieldFormLoading ? "Updating..." : "Update Field"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditFieldModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Field Modal */}
      {showDeleteFieldModal && fieldToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 text-center">
            <h2 className="text-xl font-bold mb-4 text-red-700">Delete EMR Field</h2>
            <p className="mb-6">Are you sure you want to delete the field <span className="font-semibold">"{fieldToDelete.name}"</span>? This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => { setShowDeleteFieldModal(false); setFieldToDelete(null); }}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteField}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EMRTypes; 