import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import Accordion from '../../../../components/Common/Accordion';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';
import { dcAmendmentAndOrDraftSelector } from '../redux/selector';

import AmendmentForm from './AmendmentForm';
import AmendmentResponses from './AmendmentResponses';
import DCAmendmentAuditLog from './DCAmendmentAuditLog';

const AmendmentSummary = ({ index, locApp, isPreview }) => {
  const { t } = useTranslation();
  const dcAmendment = useSelector(dcAmendmentAndOrDraftSelector);

  const currentRecordName = t(LocAmendUtils.getAmendmentName(dcAmendment), {
    index
  });
  const header = isPreview
    ? 'features.DCAmendment.Detail.components.AmendmentSummary.label.preview'
    : 'features.DCAmendment.Detail.components.AmendmentSummary.label.review';
  const headerParams = { recordName: currentRecordName };

  return (
    <>
      {dcAmendment && (
        <>
          <Accordion
            header={
              'features.DCAmendment.Detail.components.AmendmentSummary.label.amendmentDetails'
            }
          >
            <AmendmentResponses dcAmendment={dcAmendment} />
          </Accordion>
          <AmendmentForm
            header={header}
            headerParams={headerParams}
            contractVersion={locApp?._data?.contractVersion}
          />
        </>
      )}
      <Accordion header={'common.label.auditLog'}>
        <DCAmendmentAuditLog />
      </Accordion>
    </>
  );
};

export default AmendmentSummary;
