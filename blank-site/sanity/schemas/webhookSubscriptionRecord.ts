import { defineField, defineType } from 'sanity'

export const webhookSubscriptionRecord = defineType({
  name: 'webhookSubscription',
  title: 'Webhook Subscription Record',
  type: 'document',
  fields: [
    defineField({
      name: 'subscriptionId',
      title: 'Microsoft Graph Subscription ID',
      type: 'string',
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'resource',
      title: 'Watched Resource',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'notificationUrl',
      title: 'Notification URL',
      type: 'url',
      readOnly: true,
    }),
    defineField({
      name: 'expirationDateTime',
      title: 'Expiration Date & Time (UTC)',
      type: 'datetime',
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'lastRenewedAt',
      title: 'Last Renewed At',
      type: 'datetime',
      readOnly: true,
    }),
  ],
  preview: {
    select: {
      title: 'subscriptionId',
      subtitle: 'expirationDateTime',
    },
    prepare({ title, subtitle }) {
      return {
        title: title || 'No Active Subscription',
        subtitle: subtitle ? `Expires: ${new Date(subtitle).toLocaleString()}` : 'Not registered',
      }
    },
  },
})
