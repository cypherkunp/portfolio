import { renderWithRouter } from '@/test/render-with-router';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PostPager } from '@/components/post-pager';

const older = { slug: 'older', title: 'Older post', publishedOn: '09-10-2026' };
const newer = { slug: 'newer', title: 'Newer post', publishedOn: '16-10-2026' };

describe('PostPager', () => {
  it('links the newer post as next and the older post as prev, with titles and dates', async () => {
    await renderWithRouter(<PostPager prev={older} next={newer} />, '/posts/current');

    const nav = screen.getByRole('navigation', { name: 'Keep reading' });
    const links = screen.getAllByRole('link');
    expect(nav).toBeInTheDocument();
    expect(links.map(link => link.getAttribute('href'))).toEqual(['/posts/newer', '/posts/older']);
    expect(links[0]).toHaveTextContent('next16/10/26Newer post');
    expect(links[1]).toHaveTextContent('prev09/10/26Older post');
  });

  it('renders only the side that exists', async () => {
    await renderWithRouter(<PostPager prev={older} next={null} />, '/posts/current');

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.queryByText('next')).not.toBeInTheDocument();
  });

  it('renders nothing without neighbours', async () => {
    await renderWithRouter(<PostPager prev={null} next={null} />, '/posts/current');

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('top-aligns each row so a wrapped title stays beside its date', async () => {
    await renderWithRouter(<PostPager prev={older} next={newer} />, '/posts/current');

    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveClass('items-start');
      expect(link).not.toHaveClass('items-center');
    }
  });
});
