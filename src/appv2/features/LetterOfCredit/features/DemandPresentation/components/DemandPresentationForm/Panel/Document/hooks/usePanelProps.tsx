import { useMemo } from 'react';
import { FormPanelProps } from 'src/appv2/components/Form/FormPanel';
import { Document as Doc } from 'src/types';
import useIsReviewingBankEditing from './useIsReviewingBankEditing';

const usePanelProps = (
  document: Doc,
  preview?: boolean
): Pick<FormPanelProps, 'readOnly'> => {
  const isEditing = useIsReviewingBankEditing(document);
  return useMemo(
    () => ({ readOnly: !preview && isEditing ? false : undefined }),
    [isEditing, preview]
  );
};

export default usePanelProps;
