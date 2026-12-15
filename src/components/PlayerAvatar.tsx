export function isPhotoAvatar(avatar: string | null | undefined): boolean {
  return Boolean(avatar && avatar.startsWith('data:image/'));
}

interface PlayerAvatarProps {
  avatar?: string | null;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const PHOTO_SIZE_CLASSES: Record<NonNullable<PlayerAvatarProps['size']>, string> = {
  xs: 'w-5 h-5 rounded-md',
  sm: 'w-7 h-7 rounded-lg',
  md: 'w-9 h-9 rounded-xl',
  lg: 'w-12 h-12 rounded-2xl',
  xl: 'w-16 h-16 rounded-2xl',
};

const EMOJI_SIZE_CLASSES: Record<NonNullable<PlayerAvatarProps['size']>, string> = {
  xs: 'text-sm leading-none',
  sm: 'text-lg leading-none',
  md: 'text-2xl leading-none',
  lg: 'text-4xl leading-none',
  xl: 'text-5xl leading-none',
};

export function PlayerAvatar({
  avatar,
  alt = 'Avatar joueur',
  size = 'sm',
  className = '',
}: PlayerAvatarProps) {
  const safeAvatar = avatar || '🍺';

  if (isPhotoAvatar(safeAvatar)) {
    return (
      <img
        src={safeAvatar}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`object-cover border border-slate-700/80 shrink-0 inline-block ${PHOTO_SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${EMOJI_SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
    >
      {safeAvatar}
    </span>
  );
}

/**
 * Crops center square and resizes any picked photo/selfie to 96x96 JPEG
 * so it stays ultra-light (<6-10 KB) over WebSockets & Firestore standings.
 */
export function compressSelfieImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire cette photo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format d’image non reconnu.'));
      img.onload = () => {
        const renderAt = (size: number, quality: number) => {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) return null;
          const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
          const sx = Math.max(0, ((img.naturalWidth || img.width) - minSide) / 2);
          const sy = Math.max(0, ((img.naturalHeight || img.height) - minSide) / 2);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let dataUrl = renderAt(96, 0.65);
        if (!dataUrl) {
          reject(new Error('Canvas indisponible.'));
          return;
        }
        if (dataUrl.length > 12000) {
          dataUrl = renderAt(80, 0.55) ?? dataUrl;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
