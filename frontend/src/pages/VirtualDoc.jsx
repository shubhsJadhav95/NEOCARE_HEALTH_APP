import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config";

// Use a dedicated base for VirtualDoc service if provided; fallback to BASE_URL (gateway)
const VDOC_BASE = import.meta.env.VITE_VIRTUALDOC_BASE || BASE_URL;

const DISEASES = [
  "Heart Disease",
  "Diabetes",
  "Skin Allergy",
  "Asthma",
  "Fever",
  "Hypertension",
  "Thyroid",
  "Cold & Flu",
  "Back Pain",
  "Migraine",
  "Stomach Pain",
  "Eye Infection",
  "Kidney Stone",
  "Arthritis",
  "Pregnancy",
  "Dental Pain",
  "Depression",
];

// Map diseases to suggested specialization for filtering
const DISEASE_TO_SPECIALTY = {
  "Heart Disease": "Cardiologist",
  Hypertension: "Cardiologist",
  Diabetes: "Endocrinologist",
  Thyroid: "Endocrinologist",
  "Skin Allergy": "Dermatologist",
  Asthma: "Pulmonologist",
  COPD: "Pulmonologist",
  Fever: "General Physician",
  "Cold & Flu": "General Physician",
  "Back Pain": "Orthopedic",
  Migraine: "Neurologist",
  "Stomach Pain": "Gastroenterologist",
  "Eye Infection": "Ophthalmologist",
  "Kidney Stone": "Urologist",
  Arthritis: "Rheumatologist",
  Pregnancy: "Gynecologist",
  "Dental Pain": "Dentist",
  Depression: "Psychiatrist",
};

export default function VirtualDoc() {
  const [search, setSearch] = useState("");
  const [selectedDisease, setSelectedDisease] = useState("");
  const [specializationQuery, setSpecializationQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [success, setSuccess] = useState("");
  const [recentDoctor, setRecentDoctor] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [doctors, setDoctors] = useState([]);

  // Load recent doctor from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("virtualdoc_recent");
      if (saved) setRecentDoctor(JSON.parse(saved));
    } catch {}
  }, []);

  // Fetch doctors from backend service (virtualdoc-service preferred). Sends query params for id/name/specialization.
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      // Build query params from current UI state
      const q = search.trim();
      const isId = q && /^\d+$/.test(q);
      const specialization = specializationQuery
        ? specializationQuery
        : (selectedDisease ? DISEASE_TO_SPECIALTY[selectedDisease] : "");
      const params = {};

      if (q) {
        if (isId) params.id = Number(q);
        else params.name = q;
      }
      if (specialization) params.specialization = specialization;

      const candidatePaths = (import.meta.env.VITE_DOCTORS_PATHS
        ? String(import.meta.env.VITE_DOCTORS_PATHS).split(",").map((s) => s.trim()).filter(Boolean)
        : [
            "/virtual/doctors", // direct virtualdoc-service
            "/virtualdoc/doctors",
            "/api/virtualdoc/doctors",
            "/virtualdoc-service/doctors",
            "/vdoc/doctors",
            // Fallbacks
            "/api/auth/doctors",
            "/auth/doctors",
          ]).map((p) => (p.startsWith("/") ? p : `/${p}`));

      let lastError = null;
      for (const path of candidatePaths) {
        const url = `${VDOC_BASE}${path}`;
        try {
          const res = await axios.get(url, { headers, params });
          const raw = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : [];
          const normalized = raw.map((d) => ({
            id: d._id || d.id || d.code || d.uuid || String(d.name || "DOC").replace(/\s+/g, "").slice(0, 8),
            name: d.name || d.fullName || "Unknown Doctor",
            specialization: d.specialization || d.speciality || d.expertise || "General Physician",
            experience: d.experience || d.years || d.experiences?.[0]?.years || 0,
            fees: d.ticketPrice || d.fees || d.consultationFee || 500,
            city: d.address?.city || d.city || d.location || "—",
            availableTimes: d.availableTimes && d.availableTimes.length > 0
              ? d.availableTimes
              : ["10:00 AM", "12:30 PM", "04:00 PM"],
          }));
          setDoctors(normalized);
          setLoading(false);
          return; // success
        } catch (e) {
          lastError = { e, path };
          continue;
        }
      }

      setLoading(false);
      const status = lastError?.e?.response?.status;
      const failedPath = lastError?.path;
      setError(
        status
          ? `Failed to load doctors (HTTP ${status}) from ${VDOC_BASE}${failedPath}. Check VirtualDoc service route or CORS.`
          : `Failed to load doctors. Check VirtualDoc service route or CORS.`
      );
      if (lastError?.e) console.error(lastError.e);
    };
    fetchDoctors();
  }, [search, selectedDisease, specializationQuery]);

  // Apply filters
  const filteredDoctors = useMemo(() => {
    return doctors.filter((d) => {
      const byDisease = selectedDisease
        ? d.specialization === DISEASE_TO_SPECIALTY[selectedDisease]
        : true;
      const bySpec = specializationQuery
        ? d.specialization.toLowerCase().includes(specializationQuery.trim().toLowerCase())
        : true;
      const q = search.trim().toLowerCase();
      const bySearch = q ? d.name.toLowerCase().includes(q) || String(d.id).toLowerCase().includes(q) : true;
      return byDisease && bySpec && bySearch;
    });
  }, [doctors, search, selectedDisease, specializationQuery]);

  const openBooking = (doc) => {
    setSelectedDoctor(doc);
    setSelectedTime(doc.availableTimes[0] || "");
    setModalOpen(true);
  };

  const confirmBooking = () => {
    if (!selectedDoctor || !selectedTime) return;
    setSuccess(`Appointment booked successfully with ${selectedDoctor.name} at ${selectedTime}.`);
    try {
      localStorage.setItem(
        "virtualdoc_recent",
        JSON.stringify({ name: selectedDoctor.name, id: selectedDoctor.id })
      );
      setRecentDoctor({ name: selectedDoctor.name, id: selectedDoctor.id });
    } catch {}
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-sky-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-sky-900">VirtualDoc</h1>
          <p className="text-sky-700">Find specialists and book appointments instantly.</p>
        </div>

        {recentDoctor && (
          <div className="mb-3 text-sm text-sky-800">
            Recent: <span className="font-medium">{recentDoctor.name}</span> (ID: {recentDoctor.id})
          </div>
        )}

        <div className="mb-6">
          <div className="flex items-center gap-2 rounded-2xl border border-sky-100 bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-sky-200">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-sky-500">
              <path fillRule="evenodd" d="M10.5 3.75a6.75 6.75 0 104.243 11.957l3.775 3.775a.75.75 0 101.06-1.06l-3.775-3.776A6.75 6.75 0 0010.5 3.75zm-5.25 6.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0z" clipRule="evenodd" />
            </svg>
            <input
              className="w-full rounded-xl bg-transparent p-2 outline-none placeholder:text-sky-400"
              type="text"
              placeholder="Search by doctor name or ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="col-span-1">
            <label className="mb-1 block text-sm font-medium text-sky-900">Disease</label>
            <select
              className="w-full rounded-xl border border-sky-100 bg-white p-2 shadow-sm focus:ring-2 focus:ring-sky-200"
              value={selectedDisease}
              onChange={(e) => setSelectedDisease(e.target.value)}
            >
              <option value="">All diseases</option>
              {DISEASES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-1">
            <label className="mb-1 block text-sm font-medium text-sky-900">Specialization</label>
            <input
              className="w-full rounded-xl border border-sky-100 bg-white p-2 shadow-sm focus:ring-2 focus:ring-sky-200"
              type="text"
              placeholder="Type specialization (e.g., Cardiologist)"
              value={specializationQuery}
              onChange={(e) => setSpecializationQuery(e.target.value)}
            />
          </div>

          <div className="col-span-1">
            <label className="mb-1 block text-sm font-medium text-sky-900">Suggested Specialization</label>
            <input
              className="w-full cursor-not-allowed rounded-xl border border-sky-100 bg-sky-50 p-2 text-sky-700"
              readOnly
              value={
                selectedDisease ? DISEASE_TO_SPECIALTY[selectedDisease] || "—" : "—"
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDoctors.map((doc) => (
            <div key={doc.id} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-md">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-sky-900">{doc.name}</h3>
                <span className="text-xs text-sky-500">ID: {doc.id}</span>
              </div>
              <div className="mb-2 text-sm text-sky-700">{doc.specialization}</div>
              <div className="mb-1 text-sm text-sky-700">Experience: {doc.experience}+ yrs</div>
              <div className="mb-4 text-sm text-sky-700">Fees: ₹{doc.fees}</div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-sky-500">{doc.city}</span>
                <button
                  onClick={() => openBooking(doc)}
                  className="rounded-xl bg-sky-600 px-3 py-2 text-sm font-medium text-white shadow hover:bg-sky-700"
                >
                  View Details / Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>

        {loading && (
          <div className="mt-8 rounded-2xl border border-sky-100 bg-white p-6 text-center text-sky-700 shadow">
            Loading doctors...
          </div>
        )}
        {error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800 shadow">
            {error}
          </div>
        )}
        {!loading && !error && filteredDoctors.length === 0 && (
          <div className="mt-8 rounded-2xl border border-sky-100 bg-white p-6 text-center text-sky-700 shadow">
            No doctors match your filters.
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow">
            {success}
          </div>
        )}
      </div>

      {modalOpen && selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-sky-900">Book Appointment</h3>
              <p className="text-sm text-sky-700">Select a time with {selectedDoctor.name}</p>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-sky-50 p-3">
                <div className="font-medium text-sky-900">Doctor</div>
                <div className="text-sky-700">{selectedDoctor.name}</div>
              </div>
              <div className="rounded-xl bg-sky-50 p-3">
                <div className="font-medium text-sky-900">Specialization</div>
                <div className="text-sky-700">{selectedDoctor.specialization}</div>
              </div>
              <div className="rounded-xl bg-sky-50 p-3">
                <div className="font-medium text-sky-900">Fees</div>
                <div className="text-sky-700">₹{selectedDoctor.fees}</div>
              </div>
              <div className="rounded-xl bg-sky-50 p-3">
                <div className="font-medium text-sky-900">City</div>
                <div className="text-sky-700">{selectedDoctor.city}</div>
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-2 text-sm font-medium text-sky-900">Available Times</div>
              <div className="flex flex-wrap gap-2">
                {selectedDoctor.availableTimes.map((t) => (
                  <label
                    key={t}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-sm shadow-sm ${
                      selectedTime === t ? "border-sky-500 bg-sky-50 text-sky-700" : "border-sky-100 bg-white text-sky-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="appt-time"
                      value={t}
                      className="hidden"
                      checked={selectedTime === t}
                      onChange={() => setSelectedTime(t)}
                    />
                    {t}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                className="rounded-xl px-4 py-2 text-sky-700 hover:bg-slate-100"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="rounded-xl bg-emerald-600 px-4 py-2 font-medium text-white shadow hover:bg-emerald-700"
                onClick={confirmBooking}
              >
                Confirm Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}