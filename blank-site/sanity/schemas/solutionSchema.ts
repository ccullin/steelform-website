import { defineField, defineType } from 'sanity'
import { isRoutableParentSlug, isSolutionSlugSegment } from '../../src/lib/solution-paths'

export const solutionSchema = defineType({
  name: 'solution',
  title: 'Solution',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'solutionType',
      title: 'Solution Type',
      type: 'string',
      options: {
        list: [
          { title: 'Parent Solution', value: 'parent' },
          { title: 'Child Solution', value: 'child' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'parent',
      title: 'Parent Solution',
      type: 'reference',
      to: [{ type: 'solution' }],

      hidden: ({ parent }) => parent?.solutionType !== 'child',

      validation: (Rule) =>
        Rule.custom((value, context) => {
          const solutionType = (
            context.document as {
              solutionType?: 'parent' | 'child'
            }
          )?.solutionType

          if (solutionType === 'child' && !value) {
            return 'Child solutions must have a parent solution'
          }

          return true
        }),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (rule) => rule.required().custom((slug, { document }) => {
        if (!slug?.current) return true
        if (!isSolutionSlugSegment(slug.current)) {
          return 'Start with a lowercase letter or number and use only lowercase letters, numbers, hyphens, and underscores.'
        }
        if (document?.solutionType === 'parent' && !isRoutableParentSlug(slug.current)) {
          return 'This slug is reserved for a top-level site route. Choose another slug.'
        }
        return true
      }),
    }),
    defineField({
      name: 'seo',
      title: 'SEO Metadata',
      type: 'seo',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image',
      type: 'imageWithAlt',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
    }),
    defineField({
      name: 'mainContent',
      title: 'Main Content',
      type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
        },
      ],
    }),
  ],
})