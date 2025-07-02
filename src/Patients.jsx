import React, { useEffect, useState, useRef } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, XMarkIcon, EllipsisVerticalIcon } from '@heroicons/react/24/outline';
import { environment } from "./environment";
import { useAuth } from "./App";

const API_URL = `${environment.apiUrl}/api/patients`;
const initialForm = { first_name: '', last_name: '', date_of_birth: '', phone: '', email: '', address: '', collateral_first_name: '', collateral_last_name: '', collateral_email: '' };

function PatientModal({ open, onClose, onSave, form, setForm, loading, error, isEdit }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm relative my-8">
        <div className="py-8 px-8 max-h-[calc(90vh-80px)] overflow-y-auto">
          <button
            className="absolute top-3 right-3 text-slate-400 hover:text-slate-700"
            onClick={onClose}
            aria-label="Close"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-bold mb-6 text-center">{isEdit ? 'Edit Patient' : 'New Patient'}</h2>
          <form
            onSubmit={e => {
              e.preventDefault();
              onSave();
            }}
            className="flex flex-col gap-2"
          >
            <div>
              <label className="block mb-1 font-medium">First Name</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={form.first_name}
                onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
                required
                maxLength={100}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Last Name</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={form.last_name}
                onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
                required
                maxLength={100}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Date of Birth</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                type="date"
                value={form.date_of_birth}
                onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Phone</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={form.phone}
                onChange={e => {
                  // Only allow numbers
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setForm(f => ({ ...f, phone: val }));
                }}
                maxLength={20}
                inputMode="numeric"
                pattern="[0-9]*"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Email</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                maxLength={255}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Address</label>
              <textarea
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-y min-h-[60px]"
                value={form.address}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                maxLength={500}
              />
            </div>
            <div className="mt-2 mb-2 border-t pt-2">
              <div className="font-bold mb-2 text-slate-700 text-center mt-4">Collateral</div>
              <div className="mb-1">
                <label className="block mb-1 font-medium">First Name</label>
                <input
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.collateral_first_name}
                  onChange={e => setForm(f => ({ ...f, collateral_first_name: e.target.value }))}
                  maxLength={100}
                />
              </div>
              <div className="mb-1">
                <label className="block mb-1 font-medium">Last Name</label>
                <input
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.collateral_last_name}
                  onChange={e => setForm(f => ({ ...f, collateral_last_name: e.target.value }))}
                  maxLength={100}
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Email</label>
                <input
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  type="email"
                  value={form.collateral_email}
                  onChange={e => setForm(f => ({ ...f, collateral_email: e.target.value }))}
                  maxLength={255}
                />
              </div>
            </div>
            {error && <div className="text-red-500 text-sm text-center">{error}</div>}
            <button
              type="submit"
              className="mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-60"
              disabled={loading}
            >
              {loading ? (isEdit ? 'Saving...' : 'Adding...') : (isEdit ? 'Save Changes' : 'Add Patient')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ open, onClose, onConfirm, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm relative flex flex-col items-center">
        <h2 className="text-xl font-bold mb-4">Delete Patient?</h2>
        <p className="mb-6 text-center">Are you sure you want to delete this patient? This action cannot be undone.</p>
        <div className="flex gap-4">
          <button
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-2 px-5 rounded-lg"
            onClick={onClose}
            disabled={loading}
          >Cancel</button>
          <button
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-5 rounded-lg"
            onClick={onConfirm}
            disabled={loading}
          >{loading ? 'Deleting...' : 'Delete'}</button>
        </div>
      </div>
    </div>
  );
}

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
};

// Helper to get token from localStorage
function getToken() {
  return localStorage.getItem("token");
}

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [apiError, setApiError] = useState('');
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const patientsPerPage = 8;
  const [menuOpenId, setMenuOpenId] = useState(null);
  const menuRefs = useRef({});

  useEffect(() => {
    if (menuOpenId === null) return;
    function handleClickOutside(event) {
      const menu = menuRefs.current[menuOpenId];
      if (menu && !menu.contains(event.target)) {
        setMenuOpenId(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpenId]);

  // Fetch patients
  useEffect(() => {
    fetchPatients();
    // eslint-disable-next-line
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    setApiError("");
    try {
      const res = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      const data = await res.json();
      console.log("GET /patients response:", data);
      if (!res.ok) throw new Error("Failed to fetch patients");
      setPatients(data);
    } catch (err) {
      setApiError("Could not load patients from the server.");
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const openNewModal = () => {
    setForm(initialForm);
    setEditId(null);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (patient) => {
    setForm({
      first_name: patient.first_name || '',
      last_name: patient.last_name || '',
      date_of_birth: patient.date_of_birth || '',
      phone: patient.phone || '',
      email: patient.email || '',
      address: patient.address || '',
      collateral_first_name: patient.collateral_first_name || '',
      collateral_last_name: patient.collateral_last_name || '',
      collateral_email: patient.collateral_email || '',
    });
    setEditId(patient.id);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormError("");
    setModalLoading(true);
    // Validation
    if (!form.first_name.trim() || !form.last_name.trim() || !form.date_of_birth) {
      setFormError("First Name, Last Name, and Date of Birth are required.");
      setModalLoading(false);
      return;
    }
    // Convert date_of_birth to ISO datetime string
    const dobDate = form.date_of_birth ? new Date(form.date_of_birth) : null;
    const dobIso = dobDate ? dobDate.toISOString().split('T')[0] + 'T00:00:00' : '';
    const formToSend = {
      ...form,
      date_of_birth: dobIso,
      phone: form.phone.trim() === '' ? null : form.phone,
      email: form.email.trim() === '' ? null : form.email,
      address: form.address.trim() === '' ? null : form.address,
      collateral_first_name: form.collateral_first_name.trim() === '' ? null : form.collateral_first_name,
      collateral_last_name: form.collateral_last_name.trim() === '' ? null : form.collateral_last_name,
      collateral_email: form.collateral_email.trim() === '' ? null : form.collateral_email,
    };
    let res, data;
    try {
      if (editId) {
        // Edit
        res = await fetch(`${API_URL}/${editId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify(formToSend),
        });
        data = await res.json().catch(() => ({}));
        console.log("PUT /patients/", editId, "response:", data);
        if (!res.ok) throw new Error("Failed to update patient");
        setSuccessMsg("Patient updated!");
      } else {
        // New
        res = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify(formToSend),
        });
        data = await res.json().catch(() => ({}));
        console.log("POST /patients response:", data);
        if (!res.ok) throw new Error("Failed to add patient");
        setSuccessMsg("Patient added!");
      }
      setModalOpen(false);
      await fetchPatients();
    } catch (err) {
      setFormError(err.message || "Error saving patient");
    } finally {
      setModalLoading(false);
      setTimeout(() => setSuccessMsg(""), 2000);
    }
  };

  const openDeleteModal = (id) => {
    setDeleteId(id);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const res = await fetch(`${API_URL}/${deleteId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      console.log("DELETE /patients/", deleteId, "response:", data);
      if (!res.ok) throw new Error("Failed to delete patient");
      setSuccessMsg("Patient deleted!");
      setConfirmOpen(false);
      await fetchPatients();
    } catch (err) {
      setSuccessMsg("Error deleting patient");
    } finally {
      setDeleteLoading(false);
      setTimeout(() => setSuccessMsg(""), 2000);
    }
  };

  // Filter patients by search
  const filteredPatients = patients.filter(p => {
    const searchTerm = search.toLowerCase();
    return (
      (p.first_name || '').toLowerCase().includes(searchTerm) ||
      (p.last_name || '').toLowerCase().includes(searchTerm) ||
      (p.phone || '').toLowerCase().includes(searchTerm) ||
      (p.email || '').toLowerCase().includes(searchTerm) ||
      (p.address || '').toLowerCase().includes(searchTerm) ||
      (p.collateral_first_name || '').toLowerCase().includes(searchTerm) ||
      (p.collateral_last_name || '').toLowerCase().includes(searchTerm) ||
      (p.collateral_email || '').toLowerCase().includes(searchTerm)
    );
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * patientsPerPage,
    currentPage * patientsPerPage
  );

  return (
    <div className="w-full min-h-screen flex flex-col bg-[#f6f8fc] p-0">
      <div className="w-full bg-white min-h-screen flex flex-col p-6">
        <div className="flex w-full items-center justify-between mb-4">
          <div className="flex flex-col flex-1">
            <h2 className="text-2xl font-bold mb-2">Patients</h2>
            <input
              type="text"
              placeholder="Search patients by name..."
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-64 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <button
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg shadow transition ml-4"
            onClick={openNewModal}
          >
            <PlusIcon className="w-5 h-5" /> New Patient
          </button>
        </div>
        {successMsg && <div className="text-green-600 mb-4">{successMsg}</div>}
        {apiError && <div className="text-red-600 mb-4">{apiError}</div>}
        {loading ? (
          <div className="text-slate-500">Loading patients...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 w-full">
            {paginatedPatients.map((p) => {
              const initials = `${(p.first_name?.[0] || '').toUpperCase()}${(p.last_name?.[0] || '').toUpperCase()}`;
              return (
                <div
                  key={p.id}
                  className="relative bg-white rounded-xl shadow-md p-2 max-w-xs flex flex-col items-center min-h-[180px] h-full border border-slate-100 group transition-transform hover:-translate-y-1 hover:shadow-lg"
                  style={{ boxShadow: '0 4px 16px 0 rgba(60,72,100,0.10)' }}
                >
                  {/* 3-dots menu */}
                  <div className="absolute top-3 right-3 z-10" ref={el => menuRefs.current[p.id] = el}>
                    <button
                      className="p-2 rounded-full bg-slate-100 hover:bg-blue-100 shadow-sm transition"
                      onClick={() => setMenuOpenId(menuOpenId === p.id ? null : p.id)}
                      title="More options"
                    >
                      <EllipsisVerticalIcon className="w-5 h-5 text-slate-500" />
                    </button>
                    {menuOpenId === p.id && (
                      <div className="absolute right-0 mt-2 w-28 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-20">
                        <button
                          className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 text-blue-700 flex items-center gap-2"
                          onClick={() => { setMenuOpenId(null); openEditModal(p); }}
                        >
                          <PencilIcon className="w-4 h-4" /> Edit
                        </button>
                        <button
                          className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
                          onClick={() => { setMenuOpenId(null); openDeleteModal(p.id); }}
                        >
                          <TrashIcon className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                  {/* Avatar/Initial bubble or default profile image */}
                  {p.profile_image ? (
                    <img src={p.profile_image} alt="Profile" className="w-12 h-12 rounded-full object-cover mb-2 shadow" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-extrabold text-lg mb-2 shadow">
                      {initials}
                    </div>
                  )}
                  {/* Name */}
                  <div className="font-semibold text-lg text-slate-900 mb-1 text-center tracking-tight" style={{ fontFamily: 'Inter, Poppins, ui-sans-serif, system-ui, sans-serif' }}>
                    {p.first_name} {p.last_name}
                  </div>
                  {/* Details */}
                  <div className="flex flex-col gap-1 w-full mt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-semibold min-w-[70px]">Date of Birth</span>
                      <span className="text-sm text-slate-700">{formatDate(p.date_of_birth)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-semibold min-w-[70px]">Phone Number</span>
                      <span className="text-sm text-slate-700">{p.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-semibold min-w-[70px]">Email Address</span>
                      <span className="text-sm text-slate-700 truncate max-w-[140px]" title={p.email}>{p.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-semibold min-w-[70px]">Home Address</span>
                      <span className="text-sm text-slate-700 truncate max-w-[140px]" title={p.address}>{p.address}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex gap-2 mt-6 mb-2 items-center">
            <button
              className="px-3 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >Prev</button>
            <span className="text-slate-700">Page {currentPage} of {totalPages}</span>
            <button
              className="px-3 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >Next</button>
          </div>
        )}
      </div>
      <PatientModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        form={form}
        setForm={setForm}
        loading={modalLoading}
        error={formError}
        isEdit={!!editId}
      />
      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Patients; 