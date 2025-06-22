import { forwardRef } from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { playSound } from '@/lib/sounds';

interface SoundButtonProps extends ButtonProps {
  soundType?: 'click' | 'success' | 'buttonPress' | 'pageTransition';
  onHover?: boolean;
}

const SoundButton = forwardRef<HTMLButtonElement, SoundButtonProps>(
  ({ soundType = 'click', onHover = false, onClick, onMouseEnter, ...props }, ref) => {
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      playSound[soundType]();
      onClick?.(event);
    };

    const handleMouseEnter = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (onHover) {
        playSound.hover();
      }
      onMouseEnter?.(event);
    };

    return (
      <Button
        ref={ref}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        {...props}
      />
    );
  }
);

SoundButton.displayName = 'SoundButton';

export { SoundButton, type SoundButtonProps };