'use client';

import { Check, X } from 'lucide-react';
import { Plan } from '@/types';

interface PlanComparisonTableProps {
  plans: Plan[];
}

export function PlanComparisonTable({ plans }: PlanComparisonTableProps) {
  const features = [
    { key: 'invoices', label: 'Monthly invoices', getValue: (p: Plan) => p.isUnlimited ? 'Unlimited' : p.invoiceLimit.toString() },
    { key: 'usdc', label: 'USDC invoices (digital dollars)', getValue: () => true },
    { key: 'sol', label: 'Pay subscription with SOL', getValue: (p: Plan) => p.features.sol },
    { key: 'paymentLinks', label: 'Payment links', getValue: () => true },
    { key: 'emailSending', label: 'Email sending', getValue: () => true },
    { key: 'statusTracking', label: 'Status tracking', getValue: () => true },
    { key: 'customBranding', label: 'Custom branding', getValue: (p: Plan) => p.features.customBranding },
    { key: 'autoConfirmation', label: 'Auto confirmation', getValue: (p: Plan) => p.features.autoConfirmation },
    { key: 'emailNotifications', label: 'Email notifications', getValue: (p: Plan) => p.features.emailNotifications },
    { key: 'csvExport', label: 'CSV export', getValue: (p: Plan) => p.features.csvExport },
    { key: 'multiWallet', label: 'Multi-wallet', getValue: (p: Plan) => p.features.multiWallet },
    { key: 'webhooksApi', label: 'Webhooks & API', getValue: (p: Plan) => p.features.webhooksApi },
    { key: 'invoiceMetadata', label: 'Invoice metadata', getValue: (p: Plan) => p.features.invoiceMetadata },
    { key: 'advancedAnalytics', label: 'Advanced analytics', getValue: (p: Plan) => p.features.advancedAnalytics },
    { key: 'multiUser', label: 'Multi-user access', getValue: (p: Plan) => p.features.multiUser },
    { key: 'multiOrg', label: 'Multiple orgs', getValue: (p: Plan) => p.features.multiOrg },
    { key: 'teamRoles', label: 'Team roles', getValue: (p: Plan) => p.features.teamRoles },
    { key: 'autoReminders', label: 'Auto reminders', getValue: (p: Plan) => p.features.autoReminders },
    { key: 'sla', label: 'SLA guarantee', getValue: (p: Plan) => p.features.sla },
    { key: 'customIntegrations', label: 'Custom integrations', getValue: (p: Plan) => p.features.customIntegrations },
    { key: 'support', label: 'Support', getValue: (p: Plan) => getSupportLabel(p.supportLevel) },
  ];

  function getSupportLabel(level: string) {
    const labels: Record<string, string> = {
      community: 'Community',
      email: 'Email',
      priority: 'Priority',
      dedicated: 'Dedicated',
      account_manager: 'Account Manager',
    };
    return labels[level] || level;
  }

  const renderValue = (value: boolean | string) => {
    if (typeof value === 'boolean') {
      return value ? (
        <Check className="w-5 h-5 text-green-600 mx-auto" />
      ) : (
        <X className="w-5 h-5 text-gray-300 mx-auto" />
      );
    }
    return <span className="text-sm font-medium">{value}</span>;
  };

  if (plans.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Loading plans...
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-white rounded-xl shadow-sm overflow-hidden">
        <thead>
          <tr className="bg-gray-50 border-b">
            <th className="text-left py-4 px-6 font-semibold text-gray-900 sticky left-0 bg-gray-50 min-w-[200px]">
              Feature
            </th>
            {plans.map((plan) => (
              <th key={plan.id} className="py-4 px-4 text-center font-semibold text-gray-900 min-w-[120px]">
                <div className="flex flex-col items-center gap-1">
                  <span>{plan.name}</span>
                  <span className="text-sm font-normal text-gray-500">
                    {plan.isCustom ? 'Custom' : `${plan.priceMonthly} ${plan.currency}/mo`}
                  </span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((feature, idx) => (
            <tr key={feature.key} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="py-3 px-6 text-gray-700 sticky left-0 bg-inherit border-r">
                {feature.label}
              </td>
              {plans.map((plan) => (
                <td key={`${plan.id}-${feature.key}`} className="py-3 px-4 text-center">
                  {renderValue(feature.getValue(plan))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
