'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, X, Zap } from 'lucide-react';
import { LanguageSwitcher } from '@/components/language-switcher';
import { plansApi } from '@/lib/api';
import { Plan } from '@/types';
import { PlanComparisonTable } from '@/components/plan-comparison-table';

export default function PricingPage() {
  const t = useTranslations();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await plansApi.getAll();
        setPlans(response.data);
      } catch (error) {
        console.error('Failed to fetch plans:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const getPlanColor = (slug: string) => {
    const colors: Record<string, { bg: string; text: string; badge: string }> = {
      starter: { bg: 'bg-green-50', text: 'text-green-600', badge: 'bg-green-100 text-green-800' },
      basic: { bg: 'bg-blue-50', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-800' },
      pro: { bg: 'bg-purple-50', text: 'text-purple-600', badge: 'bg-purple-100 text-purple-800' },
      business: { bg: 'bg-orange-50', text: 'text-orange-600', badge: 'bg-orange-100 text-orange-800' },
      enterprise: { bg: 'bg-red-50', text: 'text-red-600', badge: 'bg-red-100 text-red-800' },
    };
    return colors[slug] || { bg: 'bg-gray-50', text: 'text-gray-600', badge: 'bg-gray-100 text-gray-800' };
  };

  const getPrice = (plan: Plan) => {
    if (plan.isCustom) return 'Custom';
    return billingCycle === 'yearly' ? plan.priceYearly : plan.priceMonthly;
  };

  const getPriceLabel = (plan: Plan) => {
    if (plan.isCustom) return 'Contact us';
    const price = getPrice(plan);
    const period = billingCycle === 'yearly' ? '/year' : '/month';
    return `${price} ${plan.currency}${period}`;
  };

  const getFeaturesList = (plan: Plan) => {
    const features = [];
    features.push({
      name: plan.isUnlimited ? t('pricing.features.unlimited') : `${plan.invoiceLimit} ${t('pricing.features.weightedInvoices')}`,
      included: true,
    });
    features.push({ name: t('pricing.features.usdcInvoices'), included: true });
    features.push({ name: t('pricing.features.solSubscription'), included: plan.features.sol });
    features.push({ name: t('pricing.features.customBranding'), included: plan.features.customBranding });
    features.push({ name: t('pricing.features.autoConfirmation'), included: plan.features.autoConfirmation });
    features.push({ name: t('pricing.features.emailNotifications'), included: plan.features.emailNotifications });
    features.push({ name: t('pricing.features.csvExport'), included: plan.features.csvExport });
    features.push({ name: t('pricing.features.multiWallet'), included: plan.features.multiWallet });
    features.push({ name: t('pricing.features.webhooksApi'), included: plan.features.webhooksApi });
    features.push({ name: t('pricing.features.invoiceMetadata'), included: plan.features.invoiceMetadata });
    features.push({ name: t('pricing.features.advancedAnalytics'), included: plan.features.advancedAnalytics });
    features.push({ name: t('pricing.features.multiUser'), included: plan.features.multiUser });
    features.push({ name: t('pricing.features.multiOrg'), included: plan.features.multiOrg });
    features.push({ name: t('pricing.features.teamRoles'), included: plan.features.teamRoles });
    features.push({ name: t('pricing.features.autoReminders'), included: plan.features.autoReminders });
    features.push({ name: t('pricing.features.slaGuarantee'), included: plan.features.sla });
    features.push({ name: t('pricing.features.customIntegrations'), included: plan.features.customIntegrations });
    return features;
  };

  const getSupportLabel = (level: string) => {
    const labels: Record<string, string> = {
      community: t('pricing.support.community'),
      email: t('pricing.support.email'),
      priority: t('pricing.support.priority'),
      dedicated: t('pricing.support.dedicated'),
      account_manager: t('pricing.support.accountManager'),
    };
    return labels[level] || t('pricing.support.community');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-xl font-bold text-gray-900">
              {t('common.appName')}
            </Link>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Link href="/login">
                <Button variant="ghost">{t('nav.signIn')}</Button>
              </Link>
              <Link href="/register">
                <Button>{t('nav.getStarted')}</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              {t('pricing.title')}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              {t('pricing.subtitle')}
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  billingCycle === 'monthly'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t('pricing.monthly')}
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  billingCycle === 'yearly'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t('pricing.yearly')}
                <Badge className="ml-2 bg-green-100 text-green-800">{t('pricing.saveTwoMonths')}</Badge>
              </button>
            </div>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
                {[...Array(5)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-6 bg-gray-200 rounded w-20 mb-2"></div>
                      <div className="h-8 bg-gray-200 rounded w-32"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {[...Array(6)].map((_, j) => (
                          <div key={j} className="h-4 bg-gray-200 rounded"></div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {plans.map((plan) => {
                  const colors = getPlanColor(plan.slug);
                  const isPopular = plan.slug === 'pro';
                  const features = getFeaturesList(plan);

                  return (
                    <Card
                      key={plan.id}
                      className={`relative flex flex-col ${isPopular ? 'border-purple-500 border-2 shadow-lg' : ''}`}
                    >
                      {isPopular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <Badge className="bg-purple-600 text-white px-3 py-1">
                            <Zap className="w-3 h-3 mr-1" />
                            {t('pricing.mostPopular')}
                          </Badge>
                        </div>
                      )}
                      <CardHeader className={`${colors.bg} rounded-t-lg`}>
                        <Badge className={`w-fit ${colors.badge}`}>{plan.name}</Badge>
                        <CardTitle className="text-2xl mt-2">
                          {plan.isCustom ? (
                            'Custom'
                          ) : (
                            <>
                              {getPrice(plan)} <span className="text-sm font-normal text-gray-600">{plan.currency}</span>
                            </>
                          )}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {plan.isCustom ? t('pricing.contactSales') : billingCycle === 'yearly' ? t('pricing.perYear') : t('pricing.perMonth')}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1 pt-6">
                        <p className="text-sm text-gray-600 mb-4">{plan.targetAudience}</p>
                        <ul className="space-y-2">
                          {features.slice(0, 8).map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                              {feature.included ? (
                                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              ) : (
                                <X className="w-4 h-4 text-gray-300 mt-0.5 flex-shrink-0" />
                              )}
                              <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                                {feature.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <p className="text-sm text-gray-600 mt-4 pt-4 border-t">
                          {getSupportLabel(plan.supportLevel)}
                        </p>
                      </CardContent>
                      <CardFooter>
                        <Link href={plan.isCustom ? '/contact' : '/register'} className="w-full">
                          <Button className="w-full" variant={isPopular ? 'default' : 'outline'}>
                            {plan.isCustom ? t('pricing.contactSales') : t('pricing.getStarted')}
                          </Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Feature Comparison Table */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-4">{t('pricing.comparePlans')}</h2>
            <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
              {t('pricing.compareSubtitle')}
            </p>
            <PlanComparisonTable plans={plans} />
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">{t('pricing.faq.title')}</h2>
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="font-semibold text-lg mb-2">{t('pricing.faq.q1')}</h3>
                <p className="text-gray-600">
                  {t('pricing.faq.a1')}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="font-semibold text-lg mb-2">{t('pricing.faq.q2')}</h3>
                <p className="text-gray-600">
                  {t('pricing.faq.a2')}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="font-semibold text-lg mb-2">{t('pricing.faq.q3')}</h3>
                <p className="text-gray-600">
                  {t('pricing.faq.a3')}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="font-semibold text-lg mb-2">{t('pricing.faq.q4')}</h3>
                <p className="text-gray-600">
                  {t('pricing.faq.a4')}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="font-semibold text-lg mb-2">{t('pricing.faq.q5')}</h3>
                <p className="text-gray-600">
                  {t('pricing.faq.a5')}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="font-semibold text-lg mb-2">{t('pricing.faq.q6')}</h3>
                <p className="text-gray-600">
                  {t('pricing.faq.a6')}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="font-semibold text-lg mb-2">{t('pricing.faq.q7')}</h3>
                <p className="text-gray-600">
                  {t('pricing.faq.a7')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-blue-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              {t('pricing.cta.title')}
            </h2>
            <p className="text-blue-100 mb-8">
              {t('pricing.cta.subtitle')}
            </p>
            <Link href="/register">
              <Button size="lg" variant="secondary">
                {t('pricing.cta.button')}
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-600 text-sm">
              {t('landing.footer.copyright')}
            </p>
            <div className="flex gap-6 text-sm text-gray-600">
              <a href="#" className="hover:text-gray-900">{t('landing.footer.privacy')}</a>
              <a href="#" className="hover:text-gray-900">{t('landing.footer.terms')}</a>
              <a href="#" className="hover:text-gray-900">{t('landing.footer.contact')}</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
