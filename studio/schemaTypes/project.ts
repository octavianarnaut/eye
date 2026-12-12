import { defineField, defineType } from 'sanity';

// A piece of work. Add or remove fields as you need them;
// then update projectsQuery in src/lib/sanity.ts to fetch them.
export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({ name: 'year', type: 'number' }),
    defineField({ name: 'summary', type: 'text', rows: 3 }),
    defineField({
      name: 'cover',
      title: 'Image',
      description: 'Shown under the cursor when hovering the project in the homepage list.',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'order',
      type: 'number',
      description: 'Position in the homepage list. Lower comes first (1, 2, 3...). Empty = at the end.',
    }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }, { type: 'image' }] }),
  ],
  orderings: [{ title: 'Homepage order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'order', media: 'cover' } },
});
