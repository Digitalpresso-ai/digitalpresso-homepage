import type { FC, SVGProps } from 'react';
import ArrowRightIcon from './icons/arrow-right.svg';
import LinkedinIcon from './icons/linkedin.svg';
import MailIcon from './icons/mail.svg';
import YoutubeIcon from './icons/youtube.svg';

const icons = {
  'arrow-right': ArrowRightIcon,
  linkedin: LinkedinIcon,
  mail: MailIcon,
  youtube: YoutubeIcon,
} as const;

export type IconName = keyof typeof icons;

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> {
  name: IconName;
  size?: number;
}

export const Icon: FC<IconProps> = ({ name, size = 24, style, ...rest }) => {
  const SvgIcon = icons[name];
  return (
    <SvgIcon
      width={size}
      height={size}
      style={{ width: size, height: size, flexShrink: 0, ...style }}
      {...rest}
    />
  );
};
