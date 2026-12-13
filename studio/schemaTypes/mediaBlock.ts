import { defineArrayMember, defineField, defineType } from 'sanity';

// Image(s) or video(s) with a caption underneath.
export const mediaBlock = defineType({
  name: 'mediaBlock',
  title: 'Media + caption',
  type: 'object',
  fields: [
    defineField({
      name: 'media',
      description: 'One or more images or videos, shown side by side.',
      type: 'array',
      of: [
        defineArrayMember({ type: 'image', title: 'Image', fields: [defineField({ name: 'alt', type: 'string' })] }),
        defineArrayMember({ type: 'file', name: 'video', title: 'Video', options: { accept: 'video/*' } }),
      ],
    }),
    defineField({
      name: 'caption',
      type: 'array',
      of: [defineArrayMember({ type: 'block', styles: [{ title: 'Normal', value: 'normal' }], lists: [] })],
    }),
  ],
  preview: {
    select: { caption: 'caption', media: 'media.0' },
    prepare: ({ caption, media }) => ({
      title: caption?.[0]?.children?.map((c: { text: string }) => c.text).join('') || 'Media + caption',
      media,
    }),
  },
});
