import { useEffect, useState } from 'react';
import api from '../../services/api';
import SeoHead from '../../components/common/SeoHead';
import { EmptyState, LoadingGrid } from '../../components/common/States';
import { formatCurrency, formatDate, getStatusBadgeClass } from '../../utils/formatters';

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments/my-payments')
      .then((res) => setPayments(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SeoHead title="Payment History" canonicalPath="/dashboard/payments" />
      <div>
        <p className="eyebrow">Transactions</p>
        <h1 className="text-2xl font-semibold">Payment History</h1>
      </div>

      {loading ? (
        <LoadingGrid count={2} />
      ) : payments.length === 0 ? (
        <EmptyState title="No transactions yet" description="Your online and offline payment receipts will appear here." />
      ) : (
        <div className="card-gold overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-gold-line/40 text-muted-foreground">
              <tr>
                <th className="p-4">Booking Ref</th>
                <th className="p-4">Transaction ID</th>
                <th className="p-4">Method</th>
                <th className="p-4">Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-line/20">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="p-4 font-medium text-primary">{p.booking?.bookingReference || '—'}</td>
                  <td className="p-4 font-mono text-xs">{p.providerPaymentId || p.offlineReference || p.providerOrderId || p._id}</td>
                  <td className="p-4 uppercase">{p.provider}</td>
                  <td className="p-4 text-muted-foreground">{formatDate(p.createdAt)}</td>
                  <td className="p-4 font-semibold">{formatCurrency(p.amount)}</td>
                  <td className="p-4">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs ${getStatusBadgeClass(p.status)}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
