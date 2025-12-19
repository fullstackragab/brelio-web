'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { toast } from 'sonner';
import { webhooksApi } from '@/lib/api';
import { Webhook, WebhookWithSecret, WebhookDelivery } from '@/types';
import {
  Webhook as WebhookIcon,
  Plus,
  Copy,
  Trash2,
  PlayCircle,
  RefreshCw,
  Check,
  X,
  Eye,
  EyeOff
} from 'lucide-react';

const EVENT_LABELS: Record<string, string> = {
  'invoice.created': 'Invoice Created',
  'invoice.paid': 'Invoice Paid',
  'invoice.expired': 'Invoice Expired',
  'invoice.cancelled': 'Invoice Cancelled',
};

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [availableEvents, setAvailableEvents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [createdWebhook, setCreatedWebhook] = useState<WebhookWithSecret | null>(null);
  const [showSecretDialog, setShowSecretDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedWebhook, setExpandedWebhook] = useState<string | null>(null);
  const [deliveries, setDeliveries] = useState<Record<string, WebhookDelivery[]>>({});
  const [testingId, setTestingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    fetchWebhooks();
    fetchEvents();
  }, []);

  const fetchWebhooks = async () => {
    try {
      const response = await webhooksApi.getAll();
      setWebhooks(response.data);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to fetch webhooks');
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await webhooksApi.getEvents();
      setAvailableEvents(response.data);
      setSelectedEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    }
  };

  const fetchDeliveries = async (webhookId: string) => {
    try {
      const response = await webhooksApi.getDeliveries(webhookId, 10);
      setDeliveries((prev) => ({ ...prev, [webhookId]: response.data }));
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to fetch deliveries');
    }
  };

  const handleCreate = async () => {
    if (!newWebhookUrl.trim()) {
      toast.error('Please enter a webhook URL');
      return;
    }
    if (selectedEvents.length === 0) {
      toast.error('Please select at least one event');
      return;
    }

    setCreating(true);
    try {
      const response = await webhooksApi.create({
        url: newWebhookUrl.trim(),
        events: selectedEvents,
      });
      setCreatedWebhook(response.data);
      setDialogOpen(false);
      setNewWebhookUrl('');
      setSelectedEvents(availableEvents);
      setShowSecretDialog(true);
      fetchWebhooks();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to create webhook');
    } finally {
      setCreating(false);
    }
  };

  const handleCopySecret = async () => {
    if (createdWebhook) {
      await navigator.clipboard.writeText(createdWebhook.secret);
      setCopied(true);
      toast.success('Secret copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleToggleActive = async (webhook: Webhook) => {
    try {
      await webhooksApi.update(webhook.id, { isActive: !webhook.isActive });
      toast.success(webhook.isActive ? 'Webhook disabled' : 'Webhook enabled');
      fetchWebhooks();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to update webhook');
    }
  };

  const handleTest = async (id: string) => {
    setTestingId(id);
    try {
      const response = await webhooksApi.test(id);
      if (response.data.success) {
        toast.success('Test webhook sent successfully');
      } else {
        toast.error('Test webhook failed');
      }
      fetchDeliveries(id);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to send test webhook');
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await webhooksApi.delete(id);
      toast.success('Webhook deleted');
      fetchWebhooks();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to delete webhook');
    } finally {
      setDeletingId(null);
    }
  };

  const handleEventToggle = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Webhooks</h1>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Webhooks</h1>
          <p className="text-muted-foreground">
            Receive real-time notifications for invoice events
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Webhook
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Webhook</DialogTitle>
              <DialogDescription>
                Configure a webhook endpoint to receive event notifications
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="url">Endpoint URL</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://your-server.com/webhooks"
                  value={newWebhookUrl}
                  onChange={(e) => setNewWebhookUrl(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Events</Label>
                <div className="space-y-2">
                  {availableEvents.map((event) => (
                    <div key={event} className="flex items-center space-x-2">
                      <Checkbox
                        id={event}
                        checked={selectedEvents.includes(event)}
                        onCheckedChange={() => handleEventToggle(event)}
                      />
                      <label htmlFor={event} className="text-sm cursor-pointer">
                        {EVENT_LABELS[event] || event}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={creating}>
                {creating ? 'Creating...' : 'Create Webhook'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Created Webhook Secret Dialog */}
      <Dialog open={showSecretDialog} onOpenChange={setShowSecretDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <WebhookIcon className="h-5 w-5" />
              Webhook Created
            </DialogTitle>
            <DialogDescription>
              Copy your webhook secret now. Use it to verify webhook signatures.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <code className="flex-1 text-sm break-all font-mono">
                {showSecret ? createdWebhook?.secret : '••••••••••••••••••••••••••••••••'}
              </code>
              <Button variant="ghost" size="icon" onClick={() => setShowSecret(!showSecret)}>
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={handleCopySecret}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Use this secret to verify webhook signatures using HMAC-SHA256.
            </p>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowSecretDialog(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader>
          <CardTitle>Your Webhooks</CardTitle>
          <CardDescription>
            Webhooks notify your server when invoice events occur
          </CardDescription>
        </CardHeader>
        <CardContent>
          {webhooks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <WebhookIcon className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No webhooks configured</p>
              <p className="text-sm">Add a webhook to receive real-time notifications</p>
            </div>
          ) : (
            <Accordion
              type="single"
              collapsible
              value={expandedWebhook || undefined}
              onValueChange={(value) => {
                setExpandedWebhook(value);
                if (value && !deliveries[value]) {
                  fetchDeliveries(value);
                }
              }}
            >
              {webhooks.map((webhook) => (
                <AccordionItem key={webhook.id} value={webhook.id}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-4 flex-1 text-left">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <code className="text-sm">{webhook.url}</code>
                          <Badge variant={webhook.isActive ? 'default' : 'secondary'}>
                            {webhook.isActive ? 'Active' : 'Disabled'}
                          </Badge>
                          {webhook.failureCount > 0 && (
                            <Badge variant="destructive">
                              {webhook.failureCount} failures
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {webhook.events.map((event) => (
                            <Badge key={event} variant="outline" className="text-xs">
                              {EVENT_LABELS[event] || event}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={webhook.isActive}
                            onCheckedChange={() => handleToggleActive(webhook)}
                          />
                          <Label>Enabled</Label>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTest(webhook.id)}
                          disabled={testingId === webhook.id}
                        >
                          <PlayCircle className="mr-2 h-4 w-4" />
                          {testingId === webhook.id ? 'Sending...' : 'Test'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fetchDeliveries(webhook.id)}
                        >
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Refresh
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(webhook.id)}
                          disabled={deletingId === webhook.id}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Recent Deliveries</h4>
                        {deliveries[webhook.id]?.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No deliveries yet</p>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Event</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Attempts</TableHead>
                                <TableHead>Delivered</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {deliveries[webhook.id]?.map((delivery) => (
                                <TableRow key={delivery.id}>
                                  <TableCell>
                                    <Badge variant="outline">
                                      {EVENT_LABELS[delivery.eventType] || delivery.eventType}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      {delivery.success ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                      ) : (
                                        <X className="h-4 w-4 text-red-500" />
                                      )}
                                      <span>{delivery.statusCode || 'Pending'}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>{delivery.attempts}</TableCell>
                                  <TableCell>
                                    {delivery.deliveredAt
                                      ? formatDate(delivery.deliveredAt)
                                      : 'Pending'}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Webhook Signature Verification</CardTitle>
          <CardDescription>
            Verify webhook requests are from Brelio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Each webhook request includes a signature in the <code className="bg-muted px-1 rounded">X-Webhook-Signature</code> header.
            Verify it using HMAC-SHA256:
          </p>
          <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
{`const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// In your webhook handler
app.post('/webhooks', (req, res) => {
  const signature = req.headers['x-webhook-signature'];
  const isValid = verifyWebhookSignature(
    JSON.stringify(req.body),
    signature,
    process.env.WEBHOOK_SECRET
  );

  if (!isValid) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // Process the webhook...
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
