'use client';

import { useEffect, useState } from 'react';
import { walletApi } from '@/lib/api';
import { Wallet } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function WalletsPage() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchWallets();
  }, []);

  const fetchWallets = async () => {
    try {
      const response = await walletApi.getAll();
      setWallets(response.data);
    } catch (error) {
      console.error('Failed to fetch wallets:', error);
      toast.error('Failed to load wallets');
    } finally {
      setLoading(false);
    }
  };

  const handleAddWallet = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newAddress.trim()) {
      toast.error('Please enter a wallet address');
      return;
    }

    setAdding(true);
    try {
      await walletApi.create({
        address: newAddress.trim(),
        label: newLabel.trim() || undefined,
      });
      toast.success('Wallet added successfully');
      setIsAddDialogOpen(false);
      setNewAddress('');
      setNewLabel('');
      fetchWallets();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to add wallet');
    } finally {
      setAdding(false);
    }
  };

  const handleSetPrimary = async (walletId: string) => {
    try {
      await walletApi.update(walletId, { isPrimary: true });
      toast.success('Primary wallet updated');
      fetchWallets();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to update wallet');
    }
  };

  const handleDelete = async (walletId: string) => {
    if (!confirm('Are you sure you want to delete this wallet?')) return;

    try {
      await walletApi.delete(walletId);
      toast.success('Wallet deleted');
      fetchWallets();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to delete wallet');
    }
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    toast.success('Address copied!');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Wallets</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>Add Wallet</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Solana Wallet</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddWallet} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Wallet Address *</Label>
                <Input
                  id="address"
                  placeholder="Enter your Solana wallet address"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  required
                />
                <p className="text-xs text-gray-500">
                  Must be a valid Solana address that supports USDC
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="label">Label (optional)</Label>
                <Input
                  id="label"
                  placeholder="e.g., Main Wallet"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={adding}>
                  {adding ? 'Adding...' : 'Add Wallet'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Wallets</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : wallets.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No wallets added yet</p>
              <p className="text-sm mt-1">
                Add a Solana wallet to start receiving payments
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {wallets.map((wallet) => (
                <div
                  key={wallet.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">
                        {wallet.label || 'Unnamed Wallet'}
                      </span>
                      {wallet.isPrimary && (
                        <Badge variant="secondary" className="text-xs">
                          Primary
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="text-sm text-gray-500 truncate max-w-xs">
                        {wallet.address}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyAddress(wallet.address)}
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!wallet.isPrimary && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSetPrimary(wallet.id)}
                      >
                        Set Primary
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(wallet.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Important Information</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 space-y-2">
          <p>
            <strong>Non-custodial:</strong> Brelio never holds your funds. All
            payments go directly to your wallet.
          </p>
          <p>
            <strong>USDC on Solana:</strong> Only USDC payments on the Solana
            blockchain are supported.
          </p>
          <p>
            <strong>Address validation:</strong> Make sure your wallet supports
            USDC (SPL token) before adding it.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
