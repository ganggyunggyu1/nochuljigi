import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judge, nextRecord, type Post, type Verdict } from './rank.ts';

const ourBlog = {
  authorNames: ['오븐일기'],
  addresses: ['https://blog.example.com/oven-diary'],
};

const post = (path: string, author = '다른 사람'): Post => ({
  link: `https://blog.example.com/${path}`,
  title: `${path} 글`,
  author,
});

test('같은 링크는 한 번만 세고 주제마다 1부터 매겨요', () => {
  const ours = post('oven-diary/7');
  const topics = [
    { name: '간식 인기글', posts: [post('a/1'), post('a/1')] },
    { name: '베이킹 인기글', posts: [post('a/1'), post('b/2'), ours] },
  ];
  const verdict = judge(topics, ourBlog);
  assert.ok(verdict.found);
  assert.equal(verdict.topic, '베이킹 인기글');
  assert.equal(verdict.rank, 2);
});

test('작성자 표시나 글 주소 가운데 하나만 맞아도 우리 글이에요', () => {
  for (const ours of [post('oven-diary/7'), post('moved/1', '오븐일기')]) {
    const verdict = judge([{ name: '인기글', posts: [ours] }], ourBlog);
    assert.equal(verdict.found, true);
  }
});

test('주소 앞부분만 같은 블로그는 우리 글이 아니에요', () => {
  const topics = [{ name: '인기글', posts: [post('oven-diary-2/1')] }];
  assert.deepEqual(judge(topics, ourBlog), { found: false });
});

test('못 읽으면 지난 값을 두고, 읽었는데 없으면 못 찾음이에요', () => {
  const previous: Verdict = { found: true, topic: '인기글', rank: 3, title: '머핀', link: 'x' };
  assert.equal(nextRecord(previous, { readable: false }, ourBlog), previous);
  assert.equal(nextRecord(undefined, { readable: false }, ourBlog), undefined);
  assert.deepEqual(nextRecord(previous, { readable: true, topics: [] }, ourBlog), { found: false });
});
