'use client';

import { useState } from 'react';

export default function RatingModal({ bookingId, teacherId, teacherName, onClose, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (rating === 0) {
      setError('გთხოვთ, მონიშნოთ შეფასება');
      return;
    }
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, teacherId, rating, comment }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'შეცდომა. სცადეთ თავიდან.');
        return;
      }

      onSubmitted?.();
      onClose();
    } catch {
      setError('შეცდომა. სცადეთ თავიდან.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          padding: '28px 24px',
          width: '100%',
          maxWidth: '380px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px', textAlign: 'center' }}>
          შეაფასეთ გაკვეთილი
        </h2>
        {teacherName && (
          <p style={{ textAlign: 'center', color: '#555', fontSize: '14px', marginBottom: '20px' }}>
            ინსტრუქტორი: <strong>{teacherName}</strong>
          </p>
        )}

        {/* Star rating */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '36px',
                padding: '0 2px',
                color: star <= (hovered || rating) ? '#f59e0b' : '#d1d5db',
                transition: 'color 0.1s',
              }}
              aria-label={`${star} ვარსკვლავი`}
            >
              ★
            </button>
          ))}
        </div>

        {/* Comment */}
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="კომენტარი (არასავალდებულო)"
          rows={3}
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1px solid #ddd',
            fontSize: '14px',
            resize: 'vertical',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            outline: 'none',
          }}
        />

        {error && (
          <p style={{ color: '#e53e3e', fontSize: '13px', marginTop: '8px', textAlign: 'center' }}>
            {error}
          </p>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid #ddd',
              background: '#f5f5f5',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            გაუქმება
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || rating === 0}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '10px',
              border: 'none',
              background: rating === 0 ? '#c7d2fe' : '#2a32bf',
              color: '#fff',
              cursor: rating === 0 ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: 600,
            }}
          >
            {submitting ? 'იგზავნება...' : 'გაგზავნა'}
          </button>
        </div>
      </div>
    </div>
  );
}
