import React from 'react';
import { useSelector } from 'react-redux';
import { useDcListType } from 'src/appv2/features/DcList/hooks';
import { Product } from 'src/types';
import { useImportOrExportActionDisambiguation } from '../../../hooks';
import { getDPInfoSelector } from '../../../redux';
import ReviewPresentationActions from './ReviewPresentation';
import ReleasePresentationActions from './ReleasePresentation';

export default (props: { onReturn?: () => void }) => {
  const { isCurrentHolder, myRoles } = useSelector(getDPInfoSelector) || {};
  const dcType = useDcListType();
  const applicableCategory =
    useImportOrExportActionDisambiguation() === Product.DC_IMPORT;

  if (
    !isCurrentHolder ||
    !myRoles.issuingBank ||
    !applicableCategory ||
    dcType !== Product.DC_IMPORT
  )
    return null;
  return (
    <>
      <ReviewPresentationActions {...props} />
      <ReleasePresentationActions />
    </>
  );
};
