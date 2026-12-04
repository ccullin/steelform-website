import { defineField, defineType } from 'sanity'

export const machineBrandSchema = defineType({
  name: 'machineBrand',
  title: 'Machine Brand',
  type: 'document',
  fields: [
    defineField({
      name: 'brandName',
      title: 'Brand Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'imageWithAlt',
      validation: (rule) => rule.required(),
    }),
  ],
})