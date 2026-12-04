import { type SchemaTypeDefinition } from 'sanity'
import { generalPageSchema } from './generalPageSchema'
import { seoSchema } from './seoSchema'
import { imageWithAltSchema } from './imageWithAltSchema'
import { solutionSchema } from './solutionSchema'
import { projectSchema } from './projectSchema'
import { articleSchema } from './articleSchema'
import { industrySchema } from './industrySchema'
import { machineBrandSchema } from './machineBrandSchema'
import { globalSettingsSchema } from './globalSettingsSchema'
import { agentProcessingRecord } from './agentProcessingRecord'
import { webhookSubscriptionRecord } from './webhookSubscriptionRecord'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    generalPageSchema,
    seoSchema,
    imageWithAltSchema,
    solutionSchema,
    projectSchema,
    articleSchema,
    industrySchema,
    machineBrandSchema,
    globalSettingsSchema,
    agentProcessingRecord,
    webhookSubscriptionRecord,
  ],
}
