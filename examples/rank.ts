export type Post = { link: string; title: string; author: string };
export type Topic = { name: string; posts: Post[] };
export type OurBlog = { authorNames: string[]; addresses: string[] };

export type Search = { readable: true; topics: Topic[] } | { readable: false };

export type Verdict =
  | { found: true; topic: string; rank: number; title: string; link: string }
  | { found: false };

export function countEachLinkOnce(topics: Topic[]): Topic[] {
  const seen = new Set<string>();
  return topics.map(({ name, posts }) => ({
    name,
    posts: posts.filter(({ link }) => {
      if (seen.has(link)) return false;
      seen.add(link);
      return true;
    }),
  }));
}

export function isOurPost(post: Post, blog: OurBlog): boolean {
  return (
    blog.authorNames.includes(post.author) ||
    // 끝에 '/'를 붙여야 이름이 앞부분만 같은 다른 블로그를 거를 수 있어요
    blog.addresses.some((address) => post.link.startsWith(`${address}/`))
  );
}

export function judge(topics: Topic[], blog: OurBlog): Verdict {
  for (const { name, posts } of countEachLinkOnce(topics)) {
    const index = posts.findIndex((post) => isOurPost(post, blog));
    if (index === -1) continue;
    const { title, link } = posts[index];
    return { found: true, topic: name, rank: index + 1, title, link };
  }
  return { found: false };
}

export function nextRecord(previous: Verdict | undefined, search: Search, blog: OurBlog) {
  // 못 읽은 것은 '못 찾음'이 아니라서 지난 값을 그대로 둬요
  if (!search.readable) return previous;
  return judge(search.topics, blog);
}
