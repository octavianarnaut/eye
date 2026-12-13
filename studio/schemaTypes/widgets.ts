import { defineArrayMember, defineField, defineType } from 'sanity';

// Widgets ported from verytheory.com (Semplice): carousel, before/after slider, marquee.
// Each one sits in a project's Blocks list like "Media + caption", with the same caption under it.

const caption = defineField({
  name: 'caption',
  type: 'array',
  of: [defineArrayMember({ type: 'block', styles: [{ title: 'Normal', value: 'normal' }], lists: [] })],
});

const image = (name: string, title?: string) =>
  defineField({ name, title, type: 'image', fields: [defineField({ name: 'alt', type: 'string' })] });

const captionTitle = (caption: { children?: { text: string }[] }[] | undefined, fallback: string) =>
  caption?.[0]?.children?.map((c) => c.text).join('') || fallback;

export const carousel = defineType({
  name: 'carousel',
  title: 'Carousel',
  type: 'object',
  fields: [
    defineField({
      name: 'images',
      type: 'array',
      of: [defineArrayMember({ type: 'image', fields: [defineField({ name: 'alt', type: 'string' })] })],
      validation: (r) => r.min(2),
    }),
    defineField({
      name: 'transition',
      type: 'string',
      options: { list: ['slide', 'fade'], layout: 'radio', direction: 'horizontal' },
      initialValue: 'slide',
    }),
    defineField({ name: 'autoplay', type: 'boolean', initialValue: true }),
    defineField({ name: 'interval', title: 'Seconds per slide', type: 'number', initialValue: 4, hidden: ({ parent }) => !parent?.autoplay }),
    defineField({ name: 'arrows', title: 'Show arrows', type: 'boolean', initialValue: true }),
    caption,
  ],
  preview: {
    select: { caption: 'caption', media: 'images.0' },
    prepare: ({ caption, media }) => ({ title: captionTitle(caption, 'Carousel'), subtitle: 'Carousel', media }),
  },
});

export const beforeAfter = defineType({
  name: 'beforeAfter',
  title: 'Before / after',
  type: 'object',
  fields: [
    image('before'),
    image('after'),
    defineField({
      name: 'start',
      title: 'Start position (%)',
      description: 'Where the divider starts, from the left.',
      type: 'number',
      initialValue: 50,
      validation: (r) => r.min(0).max(100),
    }),
    caption,
  ],
  preview: {
    select: { caption: 'caption', media: 'after' },
    prepare: ({ caption, media }) => ({ title: captionTitle(caption, 'Before / after'), subtitle: 'Before / after', media }),
  },
});

export const marquee = defineType({
  name: 'marquee',
  title: 'Marquee',
  type: 'object',
  description: 'An endless scrolling strip of images, or of a word.',
  fields: [
    defineField({
      name: 'images',
      type: 'array',
      of: [defineArrayMember({ type: 'image', fields: [defineField({ name: 'alt', type: 'string' })] })],
      description: 'Use images or text, not both.',
    }),
    defineField({ name: 'text', type: 'string' }),
    defineField({
      name: 'direction',
      type: 'string',
      options: { list: [{ title: 'Left to right', value: 'ltr' }, { title: 'Right to left', value: 'rtl' }], layout: 'radio' },
      initialValue: 'ltr',
    }),
    defineField({ name: 'speed', type: 'number', description: 'Pixels per second.', initialValue: 60 }),
    caption,
  ],
  preview: {
    select: { text: 'text', caption: 'caption', media: 'images.0' },
    prepare: ({ text, caption, media }) => ({ title: text || captionTitle(caption, 'Marquee'), subtitle: 'Marquee', media }),
  },
});
