import { cn, formatDate } from '@/lib/utils';
import { EyeIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Startup, Author } from '../sanity/types';
import { Skeleton } from '@/components/ui/skeleton';

export type StartupTypeCard = Omit<Startup, 'author'> & { author?: Author };

const getRandomAvatar = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

const StartupCard = ({ post }: { post: StartupTypeCard }) => {
  const { _createdAt, views, author, title, category, _id, image, description } = post;

  // Fallbacks for author and main image
  const avatarUrl = author?.image || getRandomAvatar(author?.name || 'User');
  const authorProfileUrl = author?._id ? `/user/${author._id}` : '#';
  const postImage = image || '/logo.png'; // fallback to logo.png if image missing

  return (
    <li className="startup-card group">
      {/* The image repeats the title link, so keyboard and screen-reader users skip it. */}
      <Link href={`/startup/${_id}`} tabIndex={-1} aria-hidden="true">
        <Image
          src={postImage}
          alt=""
          width={640}
          height={360}
          className="startup-card_img"
        />
      </Link>

      <div className="startup-card_body">
        <div className="flex-between gap-3">
          {category ? (
            <Link href={`/?query=${category.toLowerCase()}`} className="startup-card_cat">
              {category}
            </Link>
          ) : (
            <span />
          )}
          <p className="startup-card_date">{formatDate(_createdAt)}</p>
        </div>

        <Link href={`/startup/${_id}`}>
          <h3 className="startup-card_title group-hover:underline decoration-2 underline-offset-4">
            {title}
          </h3>
        </Link>

        <p className="startup-card_desc">{description}</p>

        <div className="startup-card_footer">
          <Link href={authorProfileUrl} className="flex items-center gap-2.5 min-w-0">
            <Image
              src={avatarUrl}
              alt=""
              width={32}
              height={32}
              className="rounded-full size-8 shrink-0"
            />
            <span className="text-sm font-medium text-ink line-clamp-1">
              {author?.name || 'Unknown author'}
            </span>
          </Link>

          <span className="flex items-center gap-1.5 text-sm text-ink/70 shrink-0">
            <EyeIcon className="size-4" aria-hidden="true" />
            {views ?? 0}
            <span className="sr-only"> views</span>
          </span>
        </div>
      </div>
    </li>
  );
};

export const StartupCardSkeleton = () => (
  <>
    {[0, 1, 2, 3, 4].map((index: number) => (
      <li key={cn('skeleton', index)}>
        <Skeleton className="startup-card_skeleton" />
      </li>
    ))}
  </>
);

export default StartupCard;
