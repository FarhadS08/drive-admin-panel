'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import TeacherDashboardHeader from '../components/TeacherDashboardHeader';

const GEORGIAN_BANKS = [
  { value: 'tbc', label: 'TBC ბანკი' },
  { value: 'bog', label: 'საქართველოს ბანკი (BOG)' },
  { value: 'liberty', label: 'ლიბერთი ბანკი' },
  { value: 'credo', label: 'კრედო ბანკი' },
  { value: 'basis', label: 'ბაზის ბანკი' },
  { value: 'other', label: 'სხვა' },
];

export default function TeacherPaymentsPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    bankName: '',
    accountNumber: '',
    accountHolder: '',
  });

  useEffect(() => {
    if (userProfile?.bankDetails) {
      setFormData({
        bankName: userProfile.bankDetails.bankName || '',
        accountNumber: userProfile.bankDetails.accountNumber || '',
        accountHolder: userProfile.bankDetails.accountHolder || '',
      });
    }
  }, [userProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { setError('გთხოვთ შეხვიდეთ სისტემაში'); return; }
    if (!formData.bankName) { setError('გთხოვთ აირჩიოთ ბანკი'); return; }
    if (!formData.accountNumber.trim()) { setError('ანგარიშის ნომერი აუცილებელია'); return; }
    if (!formData.accountHolder.trim()) { setError('ანგარიშის მფლობელის სახელი აუცილებელია'); return; }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          bankDetails: {
            bankName: formData.bankName,
            accountNumber: formData.accountNumber.trim(),
            accountHolder: formData.accountHolder.trim(),
          },
        }),
      });
      const result = await response.json();
      if (result.success) {
        setSuccess('საბანკო მონაცემები წარმატებით შეინახა');
      } else {
        setError(result.error || 'შენახვა ვერ მოხერხდა');
      }
    } catch (err) {
      console.error('Error saving bank details:', err);
      setError('დაფიქსირდა შეცდომა');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <main className="teacher-dashboard-page teacher-payments-page">
        <TeacherDashboardHeader activePage="payments" />
        <section className="teacher-payments-content">
          <p style={{ textAlign: 'center', color: '#999', marginTop: '40px' }}>იტვირთება...</p>
        </section>
      </main>
    );
  }

  return (
    <main className="teacher-dashboard-page teacher-payments-page">
      <TeacherDashboardHeader activePage="payments" />

      <section className="teacher-payments-content" aria-label="საბანკო მონაცემები">
        <h2 className="teacher-payments-title">საბანკო მონაცემები</h2>
        <p className="teacher-payments-subtitle">
          შეიყვანეთ საბანკო მონაცემები გადახდების მისაღებად
        </p>

        {error && (
          <div className="teacher-payments-message teacher-payments-error">
            {error}
          </div>
        )}
        {success && (
          <div className="teacher-payments-message teacher-payments-success">
            {success}
          </div>
        )}

        <form className="teacher-payments-form" onSubmit={handleSubmit}>
          <label className="teacher-payments-field">
            <span>ბანკი</span>
            <select name="bankName" value={formData.bankName} onChange={handleChange}>
              <option value="">აირჩიეთ ბანკი</option>
              {GEORGIAN_BANKS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </label>

          <label className="teacher-payments-field">
            <span>IBAN / ანგარიშის ნომერი</span>
            <input
              type="text"
              name="accountNumber"
              value={formData.accountNumber}
              onChange={handleChange}
              placeholder="GE00XX0000000000000000"
            />
          </label>

          <label className="teacher-payments-field">
            <span>ანგარიშის მფლობელი</span>
            <input
              type="text"
              name="accountHolder"
              value={formData.accountHolder}
              onChange={handleChange}
              placeholder="სახელი და გვარი"
            />
          </label>

          <button type="submit" className="teacher-payments-submit" disabled={saving}>
            {saving ? 'ინახება...' : 'შენახვა'}
          </button>
        </form>
      </section>
    </main>
  );
}
