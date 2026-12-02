// client/src/pages/SpaceBookingPage.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DEFAULT_ROOMS = [
  { id: 'Quiet Study Pod A', name: 'Quiet Study Pod A (1 Seat)' },
  { id: 'Quiet Study Pod B', name: 'Quiet Study Pod B (1 Seat)' },
  { id: 'Group Collaboration Room 1', name: 'Group Collaboration Room 1 (4 Seats)' },
  { id: 'Digital Research & Media Lab', name: 'Digital Research & Media Lab (2 Seats)' },
];

export default function SpaceBookingPage() {
  const { user, token } = useAuth();
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [form, setForm] = useState({
    spaceId: DEFAULT_ROOMS[0].id,
    date: '',
    startTime: '09:00',
    endTime: '11:00',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState(null);

  useEffect(() => {
    async function loadSpaces() {
      try {
        const res = await fetch(`${API_URL}/bookings/spaces`);
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setRooms(data);
          setForm((prev) => ({ ...prev, spaceId: data[0].id }));
        }
      } catch {
        // Fallback to DEFAULT_ROOMS
      }
    }
    loadSpaces();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmittedBooking(null);

    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }

    setSubmitting(true);
    try {
      const startIso = new Date(`${form.date}T${form.startTime}`).toISOString();
      const endIso = new Date(`${form.date}T${form.endTime}`).toISOString();

      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId: form.spaceId,
          startTime: startIso,
          endTime: endIso,
          notes: form.notes || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not complete space booking.');
      }

      setSubmittedBooking(data);
    } catch (err) {
      setError(err.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="booking-page">
      <div className="detail-card">
        <h1>Book a Library Study Space</h1>
        <p className="detail-author">
          Reserve a quiet pod or group study room{user?.email ? ` as ${user.email}` : ''}.
        </p>

        {error && (
          <div className="state-box error-box" role="alert">
            {Array.isArray(error) ? error.join(', ') : error}
          </div>
        )}

        {submittedBooking && (
          <div className="state-box success-box" role="status">
            <h3>Booking Confirmed</h3>
            <p>
              <strong>{submittedBooking.space?.name || form.spaceId}</strong> on{' '}
              <strong>{form.date}</strong> from <strong>{form.startTime}</strong> to{' '}
              <strong>{form.endTime}</strong>
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="stacked-form">
          <label className="form-field">
            <span>Study Space</span>
            <select
              name="spaceId"
              value={form.spaceId}
              onChange={handleChange}
              className="select-control"
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>

          <div className="form-row">
            <label className="form-field">
              <span>Date</span>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                className="search-input"
              />
            </label>

            <label className="form-field">
              <span>Start Time</span>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
                className="search-input"
              />
            </label>

            <label className="form-field">
              <span>End Time</span>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
                className="search-input"
              />
            </label>
          </div>

          <label className="form-field">
            <span>Notes (Optional)</span>
            <textarea
              name="notes"
              rows={3}
              value={form.notes}
              onChange={handleChange}
              placeholder="e.g., Need external monitor or whiteboard markers"
              className="search-input"
            />
          </label>

          <button type="submit" disabled={submitting} className="primary-btn">
            {submitting ? 'Booking...' : 'Submit Booking Request'}
          </button>
        </form>
      </div>
    </section>
  );
} 