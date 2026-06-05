import React from 'react';
import { ComponentProps } from 'react';
import { useSelector } from 'react-redux';
import { useDcListType } from 'src/appv2/features/DcList/hooks';
import { Product } from 'src/types';
import { useImportOrExportActionDisambiguation } from '../../../hooks';
import { getDPInfoSelector } from '../../../redux';
import ReviewPresentation from './ReviewPresentation';

export default (props: ComponentProps<typeof ReviewPresentation>) => {
  const dcType = useDcListType();
  const { isCurrentHolder, myRoles } = useSelector(getDPInfoSelector) || {};
  const isReviewingExportBank =
    myRoles.nominatedBank || myRoles.confirmingBank || myRoles.presentingBank;
  const applicableCategory =
    useImportOrExportActionDisambiguation() === Product.DC_EXPORT;
  const actionsNotApplicable =
    !isCurrentHolder ||
    !isReviewingExportBank ||
    !applicableCategory ||
    dcType !== Product.DC_EXPORT;
  if (actionsNotApplicable) return null;
  return <ReviewPresentation {...props} />;
};
