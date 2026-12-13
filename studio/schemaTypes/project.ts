import { defineArrayMember, defineField, defineType } from 'sanity';

// A piece of work. Matches the project page: hero -> eye -> intro -> blocks.
export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({
      name: 'order',
      type: 'number',
      description: 'Position in the homepage list. Lower comes first (1, 2, 3...). Empty = at the end.',
    }),
    defineField({
      name: 'cover',
      title: 'Listing image',
      description: 'Shown under the cursor when hovering the project in the homepage list.',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'hero',
      title: 'Hero',
      description: 'Background visual at the top of the page, behind the eye and text.',
      type: 'object',
      fields: [
        defineField({ name: 'image', type: 'image', description: 'Use an image or a video, not both.' }),
        defineField({ name: 'video', type: 'file', options: { accept: 'video/*' } }),
      ],
    }),
    defineField({ name: 'intro', type: 'text', rows: 2, description: 'The line right under the eye.' }),
    defineField({
      name: 'blocks',
      title: 'Blocks',
      description: 'The page content, top to bottom. Add as many as you like and drag to reorder.',
      type: 'array',
      of: [
        defineArrayMember({ type: 'mediaBlock' }),
        defineArrayMember({ type: 'carousel' }),
        defineArrayMember({ type: 'beforeAfter' }),
        defineArrayMember({ type: 'marquee' }),
      ],
    }),
  ],
  orderings: [{ title: 'Homepage order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'order', media: 'cover' } },
});
