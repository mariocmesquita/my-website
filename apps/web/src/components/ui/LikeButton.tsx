'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

interface LikeButtonProps {
  slug: string;
  initialLikesCount: number;
  initialLiked: boolean;
}

export function LikeButton({ slug, initialLikesCount, initialLiked }: LikeButtonProps) {
  const t = useTranslations('likeButton');
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [liked, setLiked] = useState(initialLiked);
  const [isLoading, setIsLoading] = useState(false);

  async function handleLike() {
    if (liked || isLoading) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/web-api/posts/${slug}/like`, { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        setLikesCount(json.data.likesCount);
        setLiked(true);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLike}
      disabled={liked || isLoading}
      aria-pressed={liked}
      aria-label={liked ? t('liked') : t('notLiked')}
      className={[
        'btn cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
        liked ? '!bg-ink !text-paper cursor-default' : '',
        isLoading ? 'opacity-60' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {t('label', { count: likesCount })}
    </button>
  );
}
