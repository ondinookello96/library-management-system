// client/src/pages/SpaceBookingPage.jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const ROOMS = [
  { id: 'quiet-pod-a', name: 'Quiet Study Pod A (1 Seat)' },
  { id: 'quiet-pod-b', name: 'Quiet Study Pod B (1 Seat)' },
  { id: 'collab-room-1', name: 'Group Collaboration Room 1 (4 Seats)' },
  { id: 'media-lab', name: 'Digital Research & Media Lab (2 Seats)' },
];

export default function SpaceBookingPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    spaceId: ROOMS[0].id,
    date: '',
    startTime: '09:00',
    endTime: '11:00',
    notes: '',
  });
  const [error, setError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }

    const selectedRoom = ROOMS.find((r) => r.id === form.spaceId);
    const bookingPayload = {
      spaceId: form.spaceId,
      spaceName: selectedRoom?.name,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      notes: form.notes,
      userEmail: user?.email,
      status: 'PENDING_CONFIRMATION',
    };
    setSubmittedBooking(bookingPayload);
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
            {error}
          </div>
        )}

        {submittedBooking && (
          <div className="state-box success-box" role="status">
            <h3>Reservation Request Submitted</h3>
            <p>
              <strong>{submittedBooking.spaceName}</strong> on{' '}
              <strong>{submittedBooking.date}</strong> from{' '}
              <strong>{submittedBooking.startTime}</strong> to{' '}
              <strong>{submittedBooking.endTime}</strong>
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
              {ROOMS.map((room) => (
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

          <button type="submit" className="primary-btn">
            Submit Booking Request
          </button>
        </form>
      </div>
    </section>
  );
}   