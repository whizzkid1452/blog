import { cp, rm } from 'node:fs/promises';
import { close, createIndex } from 'pagefind';

const SITE_DIRECTORY = '.vercel/output/static';
const INDEX_DIRECTORY = `${SITE_DIRECTORY}/pagefind`;
// astro dev는 빌드 산출물을 제공하지 않으므로, 로컬 검색용 색인을 public에도 둔다.
const DEV_INDEX_DIRECTORY = 'public/pagefind';

function assertNoErrors(errors) {
  if (errors.length > 0) throw new Error(`검색 색인 생성 실패: ${errors.join(', ')}`);
}

await rm(INDEX_DIRECTORY, { recursive: true, force: true });

const { index, errors: createErrors } = await createIndex();
assertNoErrors(createErrors);

const { page_count: pageCount, errors: indexErrors } = await index.addDirectory({ path: SITE_DIRECTORY });
assertNoErrors(indexErrors);

const { errors: writeErrors } = await index.writeFiles({ outputPath: INDEX_DIRECTORY });
assertNoErrors(writeErrors);
await close();

await rm(DEV_INDEX_DIRECTORY, { recursive: true, force: true });
await cp(INDEX_DIRECTORY, DEV_INDEX_DIRECTORY, { recursive: true });
console.log(`검색 색인 생성: ${pageCount}개 페이지`);
