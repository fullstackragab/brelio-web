'use client';

import { useAuthStore } from '@/lib/auth-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Wallet, CreditCard, Key, Webhook } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuthStore();

  const getPlanBadgeColor = (plan: string) => {
    const colors: Record<string, string> = {
      free: 'bg-gray-100 text-gray-800',
      starter: 'bg-green-100 text-green-800',
      basic: 'bg-blue-100 text-blue-800',
      pro: 'bg-purple-100 text-purple-800',
      business: 'bg-orange-100 text-orange-800',
      enterprise: 'bg-red-100 text-red-800',
    };
    return colors[plan?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-gray-500">Email</span>
            <span>{user?.email}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-gray-500">Company Name</span>
            <span>{user?.companyName || '-'}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-gray-500">Country</span>
            <span>{user?.country || '-'}</span>
          </div>
          <Separator />
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Subscription Plan</span>
            <div className="flex items-center gap-2">
              <Badge className={getPlanBadgeColor(user?.subscriptionPlan || 'free')}>
                {user?.subscriptionPlan || 'Free'}
              </Badge>
              <Link href="/settings/subscription">
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                  Manage
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-gray-500">Member Since</span>
            <span>
              {user?.createdAt
                ? format(new Date(user.createdAt), 'MMMM d, yyyy')
                : '-'}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Links</CardTitle>
          <CardDescription>Manage your account settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Link href="/settings/wallets">
            <Button variant="outline" className="w-full justify-start">
              <Wallet className="w-4 h-4 mr-2" />
              Manage Wallets
              <ArrowRight className="w-4 h-4 ml-auto" />
            </Button>
          </Link>
          <Link href="/settings/subscription">
            <Button variant="outline" className="w-full justify-start">
              <CreditCard className="w-4 h-4 mr-2" />
              Subscription & Billing
              <ArrowRight className="w-4 h-4 ml-auto" />
            </Button>
          </Link>
          <Link href="/settings/api-keys">
            <Button variant="outline" className="w-full justify-start">
              <Key className="w-4 h-4 mr-2" />
              API Keys
              <ArrowRight className="w-4 h-4 ml-auto" />
            </Button>
          </Link>
          <Link href="/settings/webhooks">
            <Button variant="outline" className="w-full justify-start">
              <Webhook className="w-4 h-4 mr-2" />
              Webhooks
              <ArrowRight className="w-4 h-4 ml-auto" />
            </Button>
          </Link>
          <Link href="/pricing">
            <Button variant="outline" className="w-full justify-start">
              View All Plans
              <ArrowRight className="w-4 h-4 ml-auto" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About Brelio</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 space-y-2">
          <p>
            Brelio is a non-custodial invoicing platform for receiving USDC
            payments on Solana.
          </p>
          <p>
            <strong>Version:</strong> 1.0.0
          </p>
          <p>
            <strong>Support:</strong> support@brelio.io
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
