import React from 'react';
import { CoverTheme } from '../types/cover';

interface BaustEmblemProps {
  theme: CoverTheme;
  customLogoUrl: string | null;
}

const OFFICIAL_BAUST_LOGO = '/assets/aistudio/image_b1b17bab.png';

export const BaustEmblem: React.FC<BaustEmblemProps> = ({ theme, customLogoUrl }) => {
  const logoSrc = customLogoUrl || OFFICIAL_BAUST_LOGO;
  const isMonochrome = theme === 'monochrome';

  return (
    <div className="flex flex-col items-center select-none bg-white">
      <div className="w-[112px] h-[112px] rounded-full overflow-hidden flex items-center justify-center bg-white">
        <img
          src={logoSrc}
          alt="Bangladesh Army University of Science and Technology (BAUST) Official Emblem"
          className={`w-full h-full object-contain bg-white ${
            customLogoUrl ? '' : 'scale-[1.04]'
          } ${isMonochrome ? 'grayscale contrast-125' : ''}`}
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
};
