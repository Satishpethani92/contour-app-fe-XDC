import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import LoaderWithError from '../../../components/Common/LoaderWithError';
import LcForm from '../../../components/LcForm';
import { AMENDMENT_STATUS } from '../../../constant/DCAmendment';
import { LcPipe } from '../../../pipes';
import { CardWithPadding } from '../Elements';
import useOriginalLoc from '../hooks/useOriginalLoc';
import { locAppOriginalProps } from '../../../../appv2/utils/api/locApplicationState';

const DCAmendmentOriginalDCDetail = ({ locApp }) => {
  const { t } = useTranslation();
  const { isLoading, error, originalLoc } = useOriginalLoc(locApp);
  const originalDCForm = useMemo(() => {
    return LcPipe.toForm(locAppOriginalProps(locApp));
  }, [locApp]);

  return (
    <CardWithPadding>
      <LoaderWithError isLoading={isLoading} error={error}>
        <LcForm
          form={AMENDMENT_STATUS.VIEW.formName}
          formHeader={t('common.label.originalDC')}
          content={originalDCForm}
          origin={originalDCForm}
          originalData={originalLoc?._data ?? {}}
          currentFiles={originalDCForm.attachments}
          previousFiles={originalDCForm.attachments}
          contractVersion={locApp?._data?.contractVersion}
        />
      </LoaderWithError>
    </CardWithPadding>
  );
};

export default DCAmendmentOriginalDCDetail;
