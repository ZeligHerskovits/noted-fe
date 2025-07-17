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

  useEffect(() => {
    fetchEmrTypes();
  }, []);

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
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">EMR Types</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          Add EMR Type
        </button>
      </div>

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
    </div>
  );
};

export default EMRTypes; 