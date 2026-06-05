import React from 'react';
import ReactAvatar from 'react-avatar';

const Avatar = ({
  round = true,
  size = '32px',
  customizeInitials = undefined,
  ...restProps
}) => {
  const abstractInitials = name => {
    const names = name.trim().split(/\s/);

    const firstName = names[0];
    const lastName = names.length > 1 ? names[names.length - 1] : '';

    return `${firstName[0]}${lastName && lastName[0]}`.toUpperCase();
  };

  return (
    <div data-testid={restProps['data-testid']}>
      <ReactAvatar
        initials={
          typeof customizeInitials === 'function'
            ? customizeInitials
            : abstractInitials
        }
        round={round}
        size={size}
        {...restProps}
      />
    </div>
  );
};

export default Avatar;
