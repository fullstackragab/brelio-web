'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { plansApi, subscriptionsApi } from '@/lib/api';
import { Plan, CurrentSubscription } from '@/types';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Check, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';

export default function SubscriptionPage() {
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSubscription | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [subscriptionRes, plansRes] = await Promise.all([
        subscriptionsApi.getCurrent(),
        plansApi.getAll(),
      ]);
      setCurrentSubscription(subscriptionRes.data);
      setPlans(plansRes.data);
    } catch (error) {
      console.error('Failed to fetch subscription data:', error);
      toast.error('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async () => {
    if (!selectedPlan) return;

    setProcessing(true);
    try {
      if (currentSubscription?.subscriptionId) {
        await subscriptionsApi.upgrade({
          newPlanId: selectedPlan.id,
          billingCycle,
        });
      } else {
        await subscriptionsApi.create({
          planId: selectedPlan.id,
          billingCycle,
        });
      }
      toast.success(`Successfully ${currentSubscription?.subscriptionId ? 'upgraded to' : 'subscribed to'} ${selectedPlan.name}`);
      setUpgradeDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Failed to upgrade:', error);
      toast.error('Failed to process subscription');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    setProcessing(true);
    try {
      await subscriptionsApi.cancel();
      toast.success('Subscription cancelled');
      setCancelDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Failed to cancel:', error);
      toast.error('Failed to cancel subscription');
    } finally {
      setProcessing(false);
    }
  };

  const openUpgradeDialog = (plan: Plan) => {
    setSelectedPlan(plan);
    setUpgradeDialogOpen(true);
  };

  const getUsagePercentage = () => {
    if (!currentSubscription) return 0;
    if (currentSubscription.isUnlimited) return 0;
    return Math.min((currentSubscription.invoicesUsedThisMonth / currentSubscription.invoiceLimit) * 100, 100);
  };

  const currentPlanIndex = plans.findIndex(p => p.slug === currentSubscription?.planSlug);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/settings">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Settings
            </Button>
          </Link>
        </div>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
      </div>

      <h1 className="text-2xl font-bold">Subscription</h1>

      {/* Current Plan Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Current Plan
                <Badge variant={currentSubscription?.status === 'active' ? 'default' : 'secondary'}>
                  {currentSubscription?.planName || 'Free'}
                </Badge>
              </CardTitle>
              <CardDescription>
                {currentSubscription?.subscriptionId
                  ? `${currentSubscription.amount} ${currentSubscription.currency}/${currentSubscription.billingCycle}`
                  : 'Free tier - Up to 10 invoices/month'}
              </CardDescription>
            </div>
            {currentSubscription?.status === 'cancelled' && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Cancelled
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Usage */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Invoices this month</span>
              <span className="font-medium">
                {currentSubscription?.invoicesUsedThisMonth || 0} / {currentSubscription?.isUnlimited ? 'Unlimited' : currentSubscription?.invoiceLimit || 10}
              </span>
            </div>
            {!currentSubscription?.isUnlimited && (
              <Progress value={getUsagePercentage()} className="h-2" />
            )}
          </div>

          <Separator />

          {/* Billing Period */}
          {currentSubscription?.subscriptionId && currentSubscription.currentPeriodEnd && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Current period ends</span>
              <span>{format(new Date(currentSubscription.currentPeriodEnd), 'MMMM d, yyyy')}</span>
            </div>
          )}

          {/* Features */}
          <div className="pt-2">
            <h4 className="font-medium mb-3">Included features</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span>USDC payments</span>
              </div>
              {currentSubscription?.features.sol && (
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>SOL payments</span>
                </div>
              )}
              {currentSubscription?.features.customBranding && (
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Custom branding</span>
                </div>
              )}
              {currentSubscription?.features.webhooksApi && (
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>API access</span>
                </div>
              )}
              {currentSubscription?.features.multiWallet && (
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Multi-wallet</span>
                </div>
              )}
              {currentSubscription?.features.advancedAnalytics && (
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Analytics</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
        {currentSubscription?.subscriptionId && currentSubscription.status === 'active' && (
          <CardFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(true)}>
              Cancel Subscription
            </Button>
          </CardFooter>
        )}
      </Card>

      {/* Available Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Available Plans</CardTitle>
          <CardDescription>
            Upgrade to unlock more features and higher limits
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {plans.map((plan, index) => {
              const isCurrent = plan.slug === currentSubscription?.planSlug;
              const isDowngrade = index < currentPlanIndex;

              return (
                <div
                  key={plan.id}
                  className={`flex items-center justify-between p-4 border rounded-lg ${
                    isCurrent ? 'border-blue-500 bg-blue-50' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{plan.name}</h4>
                      {isCurrent && <Badge variant="secondary">Current</Badge>}
                    </div>
                    <p className="text-sm text-gray-600">{plan.targetAudience}</p>
                    <p className="text-sm font-medium mt-1">
                      {plan.isCustom ? 'Custom pricing' : `${plan.priceMonthly} ${plan.currency}/month`}
                    </p>
                  </div>
                  <div>
                    {isCurrent ? (
                      <Button disabled variant="outline">
                        Current Plan
                      </Button>
                    ) : plan.isCustom ? (
                      <Link href="/contact">
                        <Button variant="outline">Contact Sales</Button>
                      </Link>
                    ) : (
                      <Button
                        onClick={() => openUpgradeDialog(plan)}
                        variant={isDowngrade ? 'outline' : 'default'}
                      >
                        {isDowngrade ? 'Downgrade' : 'Upgrade'}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Dialog */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {currentSubscription?.subscriptionId ? 'Change' : 'Subscribe to'} {selectedPlan?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedPlan?.description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Billing Cycle</label>
              <div className="flex gap-2">
                <Button
                  variant={billingCycle === 'monthly' ? 'default' : 'outline'}
                  onClick={() => setBillingCycle('monthly')}
                  className="flex-1"
                >
                  Monthly
                  <span className="ml-2 text-sm opacity-80">
                    {selectedPlan?.priceMonthly} {selectedPlan?.currency}
                  </span>
                </Button>
                <Button
                  variant={billingCycle === 'yearly' ? 'default' : 'outline'}
                  onClick={() => setBillingCycle('yearly')}
                  className="flex-1"
                >
                  Yearly
                  <span className="ml-2 text-sm opacity-80">
                    {selectedPlan?.priceYearly} {selectedPlan?.currency}
                  </span>
                </Button>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-sm text-green-600">Save 2 months with yearly billing!</p>
              )}
            </div>

            <Separator />

            <div className="text-sm text-gray-600">
              <p>
                You will be charged{' '}
                <strong>
                  {billingCycle === 'yearly' ? selectedPlan?.priceYearly : selectedPlan?.priceMonthly}{' '}
                  {selectedPlan?.currency}
                </strong>{' '}
                {billingCycle === 'yearly' ? 'annually' : 'monthly'}.
              </p>
              {currentSubscription?.subscriptionId && (
                <p className="mt-2">
                  Your current subscription will be cancelled and replaced with the new plan.
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setUpgradeDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpgrade} disabled={processing}>
              {processing ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your current billing period.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                Your subscription will remain active until{' '}
                {currentSubscription?.currentPeriodEnd
                  ? format(new Date(currentSubscription.currentPeriodEnd), 'MMMM d, yyyy')
                  : 'the end of your billing period'}
                . After that, you&apos;ll be moved to the free tier.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              Keep Subscription
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={processing}>
              {processing ? 'Processing...' : 'Cancel Subscription'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
