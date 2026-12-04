import { defineField, defineType } from 'sanity'

export const agentProcessingRecord = defineType({
  name: 'agentProcessingRecord',
  title: 'Agent Processing Record',
  type: 'document',
  fields: [

    // CURRENT STAGE
    defineField({
      name: 'processingStage',
      title: 'Processing Stage',
      type: 'string',
      options: {
        list: [
          { title: 'Received Webhook', value: 'receivedWebhook' },
          { title: 'Email Retrieved', value: 'emailRetrieved' },
          { title: 'LLM Complete', value: 'llmComplete' },
          { title: 'Project Created', value: 'projectCreated' },
          { title: 'Admin Notify Complete ', value: 'adminNotifyComplete' },
        ]
      }
    }),

    // ERROR RECORDS
    defineField({
      name: 'retryCount',
      type: 'number',
    }),
    defineField({
      name: 'lastErrorMessage',
      type: 'text',
    }),

    // ASSET IDs
    defineField({
      name: 'graphMessageId', // email ID that initiated project.  Also stored in project document.
      type: 'string',
    }),
    defineField({
      name: 'sanityProjectId',
      type: 'string',
    }),

    // AI QUERY RESPONSE
    defineField({
      name: 'llmResponse',
      type: 'text',
      rows: 15,
      readOnly: true,
    }),
    defineField({
      name: "newSolution", // project is for a new type of solution, so expand the solutions
      type: "string"
    }),
    defineField({
      name: "newMachineBrand", // project is for a new macine Brand not serviced before.
      type: "string"
    }),
    defineField({
      name: "adminNotifyRequired", // projet created in Draft and requires admin to review and publish.
      type: "boolean",
      readOnly: true,
    }),
        
    // TIMESTAMPS
    defineField({
      name: 'webhookReceivedAt',
      type: 'datetime',
    }),
    defineField({
      name: 'processingStartedAt',
      type: 'datetime',
    }),
    defineField({
      name: 'processingCompletedAt',
      type: 'datetime',
    }),
  ]
})
