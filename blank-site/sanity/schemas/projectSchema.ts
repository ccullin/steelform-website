import { defineField, defineType } from 'sanity'
import { LowercaseSlugInput } from '../components/LowercaseSlugInput'

export const projectSchema = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (rule) => rule.required(),
      components: {
        input: LowercaseSlugInput,
      },
    }),
    defineField({
      name: 'publishDate',
      title: 'Publish Date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'graphMessageId', // email ID that iniated this projet creation via steelform-agent
      type: 'string',
      hidden: true, // used by Agent to record processed emails
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image',
      type: 'imageWithAlt',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      of: [{ type: 'imageWithAlt' }],
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
    }),
    defineField({
      name: 'solutions',
      title: 'Solutions',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{ type: 'solution' }],
          options: {
            filter: 'solutionType == $solutionType',
            filterParams: {
              solutionType: 'child',
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'industries',
      title: 'Industries',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'industry' } }],
    }),
    defineField({
      name: 'machineBrands',
      title: 'Equipment Types',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'machineBrand' } }],
    }),
  ],
})