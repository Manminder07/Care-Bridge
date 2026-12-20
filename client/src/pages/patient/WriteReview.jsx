// Developer B
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { apiMessage } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function WriteReview() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post(endpoints.appointments.review(appointmentId), {
        rating: Number(rating),
        comment: comment.trim(),
      });
      showToast('Thank you for your review', 'success');
      navigate(`/patient/appointments/${appointmentId}`);
    } catch (error) {
      showToast(apiMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-semibold text-slate-800">Review your doctor</h1>
      <p className="mt-1 text-sm text-slate-500">Only available for completed appointments.</p>

      <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <span className="mb-2 block text-sm font-medium text-slate-700">Rating</span>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className={`h-10 w-10 rounded-lg text-sm font-semibold ${
                  rating === value
                    ? 'bg-amber-500 text-white'
                    : 'border border-slate-300 text-slate-600 hover:bg-amber-50'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-700">Comment (optional)</span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Share your experience"
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {busy ? 'Submitting...' : 'Submit review'}
        </button>
      </form>
    </div>
  );
}
