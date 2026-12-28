import { readFile } from 'node:fs/promises';
import path from 'node:path';

const FONT_DIRECTORY = path.join(process.cwd(), 'node_modules/pretendard/dist/public/static');

/** Google Sans Code에는 한글이 없어, 공유 이미지는 Pretendard로 그린다. */
export async function getOgFonts() {
  const [regular, bold] = await Promise.all([
    readFile(path.join(FONT_DIRECTORY, 'Pretendard-Regular.otf')),
    readFile(path.join(FONT_DIRECTORY, 'Pretendard-Bold.otf')),
  ]);

  return [
    { name: 'Pretendard', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Pretendard', data: bold, weight: 700 as const, style: 'normal' as const },
  ];
}
