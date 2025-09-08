import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

// Coping Skills Modals
export const CopingSkillsModals = ({
  showCopingSkillsModal,
  setShowCopingSkillsModal,
  showEditCopingSkillsModal,
  setShowEditCopingSkillsModal,
  showDeleteCopingSkillsModal,
  setShowDeleteCopingSkillsModal,
  copingSkillsForm,
  setCopingSkillsForm,
  copingSkillsFormLoading,
  copingSkillsFormError,
  handleCreateCopingSkill,
  handleUpdateCopingSkill,
  handleDeleteCopingSkill,
  selectedCopingSkill,
  copingSkillToDelete,
  setCopingSkillToDelete
}) => {
  return (
    <>
      {/* Create Coping Skill Modal */}
      {showCopingSkillsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-8 w-full max-w-md mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Add Coping Skill</h2>
              <button
                onClick={() => setShowCopingSkillsModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateCopingSkill}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Short Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={copingSkillsForm.short_description}
                    onChange={(e) => setCopingSkillsForm({ ...copingSkillsForm, short_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter short description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Long Description
                  </label>
                  <textarea
                    value={copingSkillsForm.long_description}
                    onChange={(e) => setCopingSkillsForm({ ...copingSkillsForm, long_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter long description"
                    rows="4"
                  />
                </div>
              </div>
              {copingSkillsFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {copingSkillsFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={copingSkillsFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {copingSkillsFormLoading ? "Creating..." : "Create"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCopingSkillsModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Coping Skill Modal */}
      {showEditCopingSkillsModal && selectedCopingSkill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-8 w-full max-w-md mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Coping Skill</h2>
              <button
                onClick={() => setShowEditCopingSkillsModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateCopingSkill}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Short Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={copingSkillsForm.short_description}
                    onChange={(e) => setCopingSkillsForm({ ...copingSkillsForm, short_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter short description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Long Description
                  </label>
                  <textarea
                    value={copingSkillsForm.long_description}
                    onChange={(e) => setCopingSkillsForm({ ...copingSkillsForm, long_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter long description"
                    rows="4"
                  />
                </div>
              </div>
              {copingSkillsFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {copingSkillsFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={copingSkillsFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {copingSkillsFormLoading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditCopingSkillsModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Coping Skill Modal */}
      {showDeleteCopingSkillsModal && copingSkillToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 text-center">
            <h2 className="text-xl font-bold mb-4 text-red-700">Delete Coping Skill</h2>
            <p className="mb-6">Are you sure you want to delete <span className="font-semibold">{copingSkillToDelete.short_description}</span>? This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleDeleteCopingSkill}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => { setShowDeleteCopingSkillsModal(false); setCopingSkillToDelete(null); }}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Clinical Specialties Modals
export const ClinicalSpecialtiesModals = ({
  showClinicalSpecialtiesModal,
  setShowClinicalSpecialtiesModal,
  showEditClinicalSpecialtiesModal,
  setShowEditClinicalSpecialtiesModal,
  showDeleteClinicalSpecialtiesModal,
  setShowDeleteClinicalSpecialtiesModal,
  clinicalSpecialtiesForm,
  setClinicalSpecialtiesForm,
  clinicalSpecialtiesFormLoading,
  clinicalSpecialtiesFormError,
  handleCreateClinicalSpecialty,
  handleUpdateClinicalSpecialty,
  handleDeleteClinicalSpecialty,
  selectedClinicalSpecialty,
  clinicalSpecialtyToDelete,
  setClinicalSpecialtyToDelete
}) => {
  return (
    <>
      {/* Create Clinical Specialty Modal */}
      {showClinicalSpecialtiesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-8 w-full max-w-md mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Add Clinical Specialty</h2>
              <button
                onClick={() => setShowClinicalSpecialtiesModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateClinicalSpecialty}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Short Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={clinicalSpecialtiesForm.short_description}
                    onChange={(e) => setClinicalSpecialtiesForm({ ...clinicalSpecialtiesForm, short_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter short description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Long Description
                  </label>
                  <textarea
                    value={clinicalSpecialtiesForm.long_description}
                    onChange={(e) => setClinicalSpecialtiesForm({ ...clinicalSpecialtiesForm, long_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter long description"
                    rows="4"
                  />
                </div>
              </div>
              {clinicalSpecialtiesFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {clinicalSpecialtiesFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={clinicalSpecialtiesFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {clinicalSpecialtiesFormLoading ? "Creating..." : "Create"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowClinicalSpecialtiesModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Clinical Specialty Modal */}
      {showEditClinicalSpecialtiesModal && selectedClinicalSpecialty && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-8 w-full max-w-md mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Clinical Specialty</h2>
              <button
                onClick={() => setShowEditClinicalSpecialtiesModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateClinicalSpecialty}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Short Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={clinicalSpecialtiesForm.short_description}
                    onChange={(e) => setClinicalSpecialtiesForm({ ...clinicalSpecialtiesForm, short_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter short description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Long Description
                  </label>
                  <textarea
                    value={clinicalSpecialtiesForm.long_description}
                    onChange={(e) => setClinicalSpecialtiesForm({ ...clinicalSpecialtiesForm, long_description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter long description"
                    rows="4"
                  />
                </div>
              </div>
              {clinicalSpecialtiesFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {clinicalSpecialtiesFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={clinicalSpecialtiesFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {clinicalSpecialtiesFormLoading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditClinicalSpecialtiesModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Clinical Specialty Modal */}
      {showDeleteClinicalSpecialtiesModal && clinicalSpecialtyToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 text-center">
            <h2 className="text-xl font-bold mb-4 text-red-700">Delete Clinical Specialty</h2>
            <p className="mb-6">Are you sure you want to delete <span className="font-semibold">{clinicalSpecialtyToDelete.short_description}</span>? This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleDeleteClinicalSpecialty}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => { setShowDeleteClinicalSpecialtiesModal(false); setClinicalSpecialtyToDelete(null); }}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Documentation Methods Modals
export const DocumentationMethodsModals = ({
  showDocumentationMethodsModal,
  setShowDocumentationMethodsModal,
  showEditDocumentationMethodsModal,
  setShowEditDocumentationMethodsModal,
  showDeleteDocumentationMethodsModal,
  setShowDeleteDocumentationMethodsModal,
  documentationMethodsForm,
  setDocumentationMethodsForm,
  documentationMethodsFormLoading,
  documentationMethodsFormError,
  handleCreateDocumentationMethod,
  handleUpdateDocumentationMethod,
  handleDeleteDocumentationMethod,
  selectedDocumentationMethod,
  setSelectedDocumentationMethod,
  documentationMethodToDelete,
  setDocumentationMethodToDelete
}) => {
  return (
    <>
      {/* Create Documentation Method Modal */}
      {showDocumentationMethodsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-8 w-full max-w-4xl mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Add Documentation Method</h2>
              <button
                onClick={() => setShowDocumentationMethodsModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateDocumentationMethod}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={documentationMethodsForm.name}
                    onChange={(e) => setDocumentationMethodsForm({ ...documentationMethodsForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Session Instructions
                  </label>
                  <textarea
                    value={documentationMethodsForm.session_instructions}
                    onChange={(e) => setDocumentationMethodsForm({ ...documentationMethodsForm, session_instructions: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={`REQUIRED SECTIONS - Please fill in all three sections:

Section 1: Field "Methods"
[Enter your instructions for the Methods section here]

Section 2: Field "Progress_towards_goal" 
[Enter your instructions for the Progress towards goal section here]

Section 3: Field "Recommended_changes"
[Enter your instructions for the Recommended changes section here]

Additional instructions and examples can be added below...`}
                    rows="25"
                  />
                </div>
              </div>
              {documentationMethodsFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {documentationMethodsFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={documentationMethodsFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {documentationMethodsFormLoading ? "Creating..." : "Create"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDocumentationMethodsModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Documentation Method Modal */}
      {showEditDocumentationMethodsModal && selectedDocumentationMethod && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-8 w-full max-w-4xl mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Documentation Method</h2>
              <button
                onClick={() => {
                  setShowEditDocumentationMethodsModal(false);
                  setDocumentationMethodsForm({ name: "", session_instructions: "" });
                  setSelectedDocumentationMethod(null);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateDocumentationMethod}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={documentationMethodsForm.name}
                    onChange={(e) => setDocumentationMethodsForm({ ...documentationMethodsForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Session Instructions
                  </label>
                  <textarea
                    value={documentationMethodsForm.session_instructions}
                    onChange={(e) => setDocumentationMethodsForm({ ...documentationMethodsForm, session_instructions: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={`REQUIRED SECTIONS - Please fill in all three sections:

Section 1: Field "Methods"
[Enter your instructions for the Methods section here]

Section 2: Field "Progress_towards_goal" 
[Enter your instructions for the Progress towards goal section here]

Section 3: Field "Recommended_changes"
[Enter your instructions for the Recommended changes section here]

Additional instructions and examples can be added below...`}
                    rows="25"
                  />
                </div>
              </div>
              {documentationMethodsFormError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {documentationMethodsFormError}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={documentationMethodsFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {documentationMethodsFormLoading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditDocumentationMethodsModal(false);
                    setDocumentationMethodsForm({ name: "", session_instructions: "" });
                    setSelectedDocumentationMethod(null);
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

      {/* Delete Documentation Method Modal */}
      {showDeleteDocumentationMethodsModal && documentationMethodToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 text-center">
            <h2 className="text-xl font-bold mb-4 text-red-700">Delete Documentation Method</h2>
            <p className="mb-6">Are you sure you want to delete <span className="font-semibold">{documentationMethodToDelete.name}</span>? This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleDeleteDocumentationMethod}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => { setShowDeleteDocumentationMethodsModal(false); setDocumentationMethodToDelete(null); }}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
