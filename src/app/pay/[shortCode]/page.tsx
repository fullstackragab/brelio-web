'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { payApi } from '@/lib/api';
import { PublicInvoice } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';
import { differenceInSeconds } from 'date-fns';

export default function PaymentPage() {
  const params = useParams();
  const shortCode = params.shortCode as string;

  const [invoice, setInvoice] = useState<PublicInvoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await payApi.getInvoice(shortCode);
        setInvoice(response.data);

        // Calculate initial time left
        const expiresAt = new Date(response.data.expiresAt);
        const secondsLeft = differenceInSeconds(expiresAt, new Date());
        setTimeLeft(Math.max(0, secondsLeft));
      } catch (error: unknown) {
        const err = error as { response?: { status?: number } };
        if (err.response?.status === 404) {
          setError('Invoice not found');
        } else {
          setError('Failed to load invoice');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [shortCode]);

  // Countdown timer
  useEffect(() => {
    if (invoice?.status !== 'Pending' || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [invoice?.status, timeLeft]);

  // Poll for payment status
  useEffect(() => {
    if (invoice?.status !== 'Pending') return;

    const pollInterval = setInterval(async () => {
      try {
        const response = await payApi.getInvoice(shortCode);
        if (response.data.status !== 'Pending') {
          setInvoice(response.data);
        }
      } catch {
        // Ignore polling errors
      }
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(pollInterval);
  }, [invoice?.status, shortCode]);

  const formatTimeLeft = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const copyWalletAddress = () => {
    if (invoice?.walletAddress) {
      navigator.clipboard.writeText(invoice.walletAddress);
      toast.success('Wallet address copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-48 w-48 mx-auto" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="py-12">
            <p className="text-gray-500">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invoice) {
    return null;
  }

  const isPending = invoice.status === 'Pending';
  const isPaid = invoice.status === 'Paid';
  const isExpired = invoice.status === 'Expired' || (isPending && timeLeft <= 0);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <Badge
              variant={
                isPaid ? 'default' : isExpired ? 'destructive' : 'secondary'
              }
              className="text-sm"
            >
              {isPaid ? 'Paid' : isExpired ? 'Expired' : 'Awaiting Payment'}
            </Badge>
          </div>
          <CardTitle className="text-xl">{invoice.title}</CardTitle>
          {invoice.clientName && (
            <p className="text-gray-500">For: {invoice.clientName}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Amount */}
          <div className="text-center">
            <p className="text-4xl font-bold">
              ${invoice.amount.toFixed(2)}
            </p>
            <p className="text-gray-500">{invoice.currency} on Solana</p>
          </div>

          {isPending && !isExpired && (
            <>
              {/* QR Code */}
              <div className="flex justify-center">
                <QRCodeSVG
                  value={`solana:${invoice.walletAddress}?amount=${invoice.amount}&spl-token=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`}
                  size={200}
                  className="p-2 bg-white rounded-lg"
                />
              </div>

              {/* Countdown */}
              <div className="text-center">
                <p className="text-sm text-gray-500">Expires in</p>
                <p className="text-lg font-mono font-bold text-orange-600">
                  {formatTimeLeft(timeLeft)}
                </p>
              </div>

              {/* Wallet Address */}
              <div className="space-y-2">
                <p className="text-sm text-gray-500 text-center">
                  Send USDC to this Solana address:
                </p>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-gray-100 px-3 py-2 rounded flex-1 overflow-hidden text-ellipsis text-center">
                    {invoice.walletAddress}
                  </code>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={copyWalletAddress}
                >
                  Copy Address
                </Button>
              </div>

              {/* Instructions */}
              <div className="text-xs text-gray-500 text-center space-y-1">
                <p>1. Open your Solana wallet app</p>
                <p>2. Scan the QR code or paste the address</p>
                <p>3. Send exactly ${invoice.amount.toFixed(2)} USDC</p>
                <p>4. Payment will be confirmed automatically</p>
              </div>
            </>
          )}

          {isPaid && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="text-lg font-medium text-green-600">
                Payment Received!
              </p>
              <p className="text-gray-500 text-sm mt-1">
                Thank you for your payment.
              </p>
            </div>
          )}

          {isExpired && !isPaid && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <p className="text-lg font-medium text-red-600">
                Invoice Expired
              </p>
              <p className="text-gray-500 text-sm mt-1">
                Please contact the sender for a new invoice.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
