import { isOpenableArticleUrl } from '../articleLinks';

describe('isOpenableArticleUrl', () => {
  it('accepts https urls with a host', () => {
    expect(isOpenableArticleUrl('https://www.example.com/artikel/1')).toBe(true);
  });

  it.each(['http://www.example.com/artikel/1', 'javascript:alert(1)', 'intent://scan#Intent;end', 'not a url', ''])(
    'rejects %s',
    (url) => {
      expect(isOpenableArticleUrl(url)).toBe(false);
    },
  );
});
