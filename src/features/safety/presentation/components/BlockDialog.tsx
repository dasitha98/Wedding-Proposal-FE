import { useEffect, useState } from 'react';

import { ConfirmDialog } from '../../../../shared/components';
import { useBlockMutation, useUnblockMutation } from '../../data/api/safetyApi';

interface BlockDialogProps {
  visible: boolean;
  profileId: string;
  profileName: string;
  /** true = this dialog unblocks; false = it blocks. */
  isBlocked: boolean;
  onClose: () => void;
  onChanged?: (nowBlocked: boolean) => void;
}

/** Confirm-then-block (or unblock) for one profile. */
export function BlockDialog({ visible, profileId, profileName, isBlocked, onClose, onChanged }: BlockDialogProps) {
  const [block, blockState] = useBlockMutation();
  const [unblock, unblockState] = useUnblockMutation();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) setError(null);
  }, [visible]);

  const handleConfirm = async () => {
    setError(null);
    try {
      if (isBlocked) await unblock(profileId).unwrap();
      else await block(profileId).unwrap();
      onChanged?.(!isBlocked);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <ConfirmDialog
      visible={visible}
      title={isBlocked ? `Unblock ${profileName}?` : `Block ${profileName}?`}
      message={
        isBlocked
          ? 'They will be able to find your profile and send you requests again. Your previous connection is not restored.'
          : 'They won’t be able to see your profile, send you requests or message you, and you won’t see them. Your connection and conversation with them will be hidden. They aren’t notified.'
      }
      confirmLabel={isBlocked ? 'Unblock' : 'Block'}
      destructive={!isBlocked}
      isLoading={blockState.isLoading || unblockState.isLoading}
      error={error}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  );
}
