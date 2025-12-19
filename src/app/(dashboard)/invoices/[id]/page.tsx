'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { invoiceApi } from '@/lib/api';
import { Invoice } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const id = params.id as string;

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await invoiceApi.get(id);
        setInvoice(response.data);
      } catch (error) {
        console.error('Failed to fetch invoice:', error);
        toast.error('Failed to load invoice');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this invoice?')) return;

    setCancelling(true);
    try {
      await invoiceApi.cancel(id);
      toast.success('Invoice cancelled');
      router.push('/invoices');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to cancel invoice');
    } finally {
      setCancelling(false);
    }
  };

  const copyPaymentLink = () => {
    const link = `${window.location.origin}/pay/${invoice?.shortCode}`;
    navigator.clipboard.writeText(link);
    toast.success('Payment link copied!');
  };

  const copyWalletAddress = () => {
    if (invoice?.walletAddress) {
      navigator.clipboard.writeText(invoice.walletAddress);
      toast.success('Wallet address copied!');
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Paid':
        return 'default';
      case 'Pending':
        return 'secondary';
      case 'Expired':
        return 'destructive';
      case 'Cancelled':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Invoice not found</p>
        <Button onClick={() => router.push('/invoices')} className="mt-4">
          Back to Invoices
        </Button>
      </div>
    );
  }

  const paymentLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/pay/${invoice.shortCode}`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">{invoice.title}</h1>
          <p className="text-gray-500">Invoice #{invoice.shortCode}</p>
        </div>
        <Badge variant={getStatusBadgeVariant(invoice.status)} className="text-lg px-3 py-1">
          {invoice.status}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Invoice Details */}
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-xl">
                ${invoice.amount.toFixed(2)} {invoice.currency}
              </span>
            </div>
            <Separator />
            {invoice.clientName && (
              <div className="flex justify-between">
                <span className="text-gray-500">Client</span>
                <span>{invoice.clientName}</span>
              </div>
            )}
            {invoice.clientEmail && (
              <div className="flex justify-between">
                <span className="text-gray-500">Email</span>
                <span>{invoice.clientEmail}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Created</span>
              <span>{format(new Date(invoice.createdAt), 'MMM d, yyyy HH:mm')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Expires</span>
              <span>{format(new Date(invoice.expiresAt), 'MMM d, yyyy HH:mm')}</span>
            </div>
            {invoice.paidAt && (
              <div className="flex justify-between">
                <span className="text-gray-500">Paid At</span>
                <span>{format(new Date(invoice.paidAt), 'MMM d, yyyy HH:mm')}</span>
              </div>
            )}
            {invoice.notes && (
              <>
                <Separator />
                <div>
                  <span className="text-gray-500 block mb-1">Notes</span>
                  <p className="text-sm">{invoice.notes}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Payment Info */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {invoice.status === 'Pending' && (
              <div className="flex justify-center mb-4">
                <QRCodeSVG
                  value={`solana:${invoice.walletAddress}?amount=${invoice.amount}&spl-token=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`}
                  size={160}
                />
              </div>
            )}

            <div>
              <span className="text-gray-500 block mb-1">Wallet Address</span>
              <div className="flex items-center gap-2">
                <code className="text-sm bg-gray-100 px-2 py-1 rounded flex-1 overflow-hidden text-ellipsis">
                  {invoice.walletAddress}
                </code>
                <Button size="sm" variant="outline" onClick={copyWalletAddress}>
                  Copy
                </Button>
              </div>
            </div>

            <div>
              <span className="text-gray-500 block mb-1">Payment Link</span>
              <div className="flex items-center gap-2">
                <code className="text-sm bg-gray-100 px-2 py-1 rounded flex-1 overflow-hidden text-ellipsis">
                  {paymentLink}
                </code>
                <Button size="sm" variant="outline" onClick={copyPaymentLink}>
                  Copy
                </Button>
              </div>
            </div>

            {invoice.transaction && (
              <>
                <Separator />
                <div>
                  <span className="text-gray-500 block mb-1">Transaction</span>
                  <a
                    href={`https://solscan.io/tx/${invoice.transaction.txSignature}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm break-all"
                  >
                    {invoice.transaction.txSignature}
                  </a>
                  <p className="text-sm text-gray-500 mt-1">
                    Amount: ${invoice.transaction.amount.toFixed(2)} USDC
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="outline" onClick={() => router.push('/invoices')}>
          Back to Invoices
        </Button>
        {invoice.status === 'Pending' && (
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling...' : 'Cancel Invoice'}
          </Button>
        )}
      </div>
    </div>
  );
}
