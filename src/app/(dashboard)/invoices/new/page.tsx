'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { invoiceApi, walletApi } from '@/lib/api';
import { Wallet } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import Link from 'next/link';

export default function NewInvoicePage() {
  const t = useTranslations();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loadingWallets, setLoadingWallets] = useState(true);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [expirationHours, setExpirationHours] = useState('24');
  const [walletId, setWalletId] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchWallets = async () => {
      try {
        const response = await walletApi.getAll();
        setWallets(response.data);
        // Set default to primary wallet
        const primaryWallet = response.data.find((w: Wallet) => w.isPrimary);
        if (primaryWallet) {
          setWalletId(primaryWallet.id);
        }
      } catch (error) {
        console.error('Failed to fetch wallets:', error);
      } finally {
        setLoadingWallets(false);
      }
    };

    fetchWallets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!walletId) {
      toast.error('Please select a wallet');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const response = await invoiceApi.create({
        title,
        amount: parsedAmount,
        expirationHours: parseInt(expirationHours),
        walletId: walletId || undefined,
        clientName: clientName || undefined,
        clientEmail: clientEmail || undefined,
        notes: notes || undefined,
      });

      toast.success('Invoice created successfully');
      router.push(`/invoices/${response.data.id}`);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  if (loadingWallets) {
    return <div>{t('common.loading')}</div>;
  }

  if (wallets.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{t('invoices.new.title')}</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-500 mb-4">
              {t('invoices.new.form.addWalletFirst')}
            </p>
            <Link href="/settings/wallets">
              <Button>{t('wallets.add')}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('invoices.new.title')}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{t('invoices.detail.details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">{t('invoices.new.form.title')} *</Label>
                <Input
                  id="title"
                  placeholder={t('invoices.new.form.titlePlaceholder')}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">{t('invoices.new.form.amount')} *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="100.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {t('currency.allInvoicesUsdc')}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="wallet">{t('invoices.new.form.wallet')} *</Label>
                <Select value={walletId} onValueChange={setWalletId}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('invoices.new.form.selectWallet')} />
                  </SelectTrigger>
                  <SelectContent>
                    {wallets.map((wallet) => (
                      <SelectItem key={wallet.id} value={wallet.id}>
                        {wallet.label || wallet.address.slice(0, 8) + '...'}{' '}
                        {wallet.isPrimary && `(${t('wallets.primary')})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="expiration">{t('invoices.new.form.expiresAt')} *</Label>
                <Select value={expirationHours} onValueChange={setExpirationHours}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12 hours</SelectItem>
                    <SelectItem value="24">24 hours</SelectItem>
                    <SelectItem value="48">48 hours</SelectItem>
                    <SelectItem value="72">72 hours</SelectItem>
                    <SelectItem value="168">7 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="clientName">{t('invoices.new.form.clientName')}</Label>
                <Input
                  id="clientName"
                  placeholder={t('invoices.new.form.clientName')}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clientEmail">{t('invoices.new.form.clientEmail')}</Label>
                <Input
                  id="clientEmail"
                  type="email"
                  placeholder={t('invoices.new.form.clientEmail')}
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">{t('invoices.new.form.notes')}</Label>
              <Textarea
                id="notes"
                placeholder={t('invoices.new.form.notesPlaceholder')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? t('invoices.new.form.submitting') : t('invoices.new.form.submit')}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                {t('common.cancel')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
