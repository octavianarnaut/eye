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
    defineField({ name: 'cover', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }, { type: 'image' }] }),
  ],
  preview: { select: { title: 'title', subtitle: 'year', media: 'cover' } },
});
