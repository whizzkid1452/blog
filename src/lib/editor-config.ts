export function createEditorConfig(origin: string, branch: string, local: boolean) {
  const date = { name: 'date', label: '날짜', widget: 'datetime', format: 'YYYY-MM-DD', date_format: 'YYYY-MM-DD', time_format: false, picker_utc: true };
  const common = [
    { name: 'title', label: '제목', widget: 'string' },
    { name: 'description', label: '요약', widget: 'text' },
    date,
  ];
  const publication = [
    { name: 'draft', label: '임시글', widget: 'boolean', default: true },
    { name: 'visibility', label: '공개 여부', widget: 'select', options: ['public', 'private'], default: 'public' },
  ];
  const body = { name: 'body', label: '본문', widget: 'markdown' };

  return {
    load_config_file: false,
    backend: { name: 'github', repo: 'whizzkid1452/blog', branch, base_url: origin, auth_endpoint: 'api/admin/auth' },
    local_backend: local,
    locale: 'ko',
    site_url: origin,
    display_url: origin,
    media_folder: 'public/images/uploads',
    public_folder: '/images/uploads',
    collections: [
      {
        name: 'posts', label: 'Devlog', folder: 'content/posts', create: true, extension: 'md', format: 'frontmatter',
        slug: '{{slug}}', preview_path: 'posts/{{slug}}', identifier_field: 'title', editor: { preview: true },
        fields: [
          ...common,
          { name: 'publishedAt', label: '발행 시각', widget: 'datetime', required: false, default: '', format: 'YYYY-MM-DDTHH:mm:ssZ', picker_utc: true },
          { name: 'tags', label: '태그', widget: 'list', min: 1 },
          ...publication,
          { name: 'featured', label: '추천 글', widget: 'boolean', default: false, required: false },
          { name: 'coverImage', label: '대표 이미지', widget: 'image', required: false },
          { name: 'coverAlt', label: '대표 이미지 설명', widget: 'string', required: false },
          { name: 'series', label: '시리즈', widget: 'object', required: false, collapsed: true, fields: [
            { name: 'name', label: '시리즈 이름', widget: 'string' },
            { name: 'order', label: '순서', widget: 'number', value_type: 'int', min: 0 },
          ] },
          body,
        ],
      },
      {
        name: 'til', label: 'TIL', folder: 'content/til', create: true, extension: 'md', format: 'frontmatter',
        slug: '{{fields.date}}', preview_path: 'til/{{fields.date}}', identifier_field: 'title', editor: { preview: true },
        fields: [...common, { name: 'topics', label: '공부 주제', widget: 'list', min: 1 }, ...publication, body],
      },
    ],
  };
}
