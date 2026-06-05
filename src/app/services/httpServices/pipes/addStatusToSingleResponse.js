import { get, set, isNil } from 'lodash';
import { $expose } from 'Tools';

import { ENDORSED_BY_BENEFICIARY } from '../../../convert/constants';
import LocAmendUtils from '../../../utils/dcAmendment/LocAmendUtils';
import LcStatusUtils from '../../../../appv2/utils/LcStatusUtils';

export function addStatusToSingleResponse({ response, locAmend }) {
  let lcResponse = get(response, '_data.lcResponse', {});
  let steps = ['.', '.', '.', '.', '.', '.'];

  if (lcResponse.applicant !== null) {
    if (lcResponse.applicant) {
      steps[0] = 'A';
    } else {
      steps[0] = 'R';
    }
  }
  if (lcResponse.beneficiary !== null) {
    // lcResponse.beneficiary could be 'ENDORSE', 'EDIT' or 'REJECT'
    // This is modified by Tom Chung, in order to tell which action beneficiary has made.
    // Refer to VTX-1350
    // https://jira.cryptoblk.io/browse/VTX-1350
    switch (lcResponse.beneficiary) {
      case 'ENDORSE':
        steps[1] = 'A'; // stands for Accepted
        break;
      case 'EDIT':
        steps[1] = 'E';
        break;
      case 'REJECT':
        steps[1] = 'R';
        break;
    }
  }
  if (lcResponse.issuer !== null) {
    if (lcResponse.issuer) {
      steps[2] = 'A';
    } else {
      steps[2] = 'R';
    }
  }
  if (lcResponse.confirmingParty !== null) {
    if (lcResponse.confirmingParty) {
      steps[3] = 'A';
    } else {
      steps[3] = 'R';
    }
  }
  if (lcResponse.availableWithBank !== null) {
    if (lcResponse.availableWithBank) {
      steps[4] = 'A';
    } else {
      steps[4] = 'R';
    }
  }
  if (lcResponse.advisingBank !== null) {
    if (lcResponse.advisingBank) {
      steps[5] = 'A';
    } else {
      steps[5] = 'R';
    }
  }

  const fullSteps = steps.join('');
  const issuanceMarks = steps.join('');

  const availableWithBank = get(
    response,
    '_data.props.parties.availableWithBank'
  );
  const confirmingBank = get(response, '_data.props.parties.confirmingBank');
  const confirmation = get(response, '_data.props.confirmation');

  function setStatus(type, status) {
    set(response, '_data.status', status);
    set(response, '_data._steps', fullSteps);
    set(response, '_data._type', type);
  }

  if (locAmend) {
    // LC Amendment
    setStatus('lc-amend', LocAmendUtils.getAmendmentStatus(locAmend));
  } else {
    // LC Insurance
    const { roles, identities, isIssued } =
      LcStatusUtils.getNextResponse(response);
    const type = isIssued ? 'lc' : 'lcapp';

    // TODO: To be removed
    set(
      response,
      '_data.issuanceStatus',
      LcStatusUtils.getIssuanceStatus(response)
    );
    set(response, '_data.isIssued', isIssued);
    set(response, '_data.nextResponseParties', identities);
    set(response, '_data.nextResponseRoles', roles);

    switch (issuanceMarks) {
      case '......':
      case 'A.....':
      case 'A.R...': {
        setStatus(type, 'PENDING_BENEFICIARY_REVIEW');
        if (get(response, '_data.lcResponse.cancelled') === true) {
          setStatus(type, 'CANCELLED');
        }
        break;
      }
      case 'AR....':
      case '.R....': {
        setStatus(type, 'REJECTED');
        break;
      }
      case '.AR...':
      case '.A....': {
        setStatus(type, ENDORSED_BY_BENEFICIARY);
        break;
      }
      case 'AA....': {
        setStatus(type, 'PENDING_ISSUER_REVIEW');
        break;
      }
      case '.E....':
      case 'AAR...':
      case '.RR...':
      case '.ER...': {
        setStatus(type, 'REJECTED_AND_PENDING_APPLICANT_UPDATE');
        break;
      }
      case 'AAA...': {
        if (isNil(confirmingBank)) {
          // if it doesn't have requested confirmation party
          if (availableWithBank) {
            setStatus(type, 'PENDING_AVAILABLE_WITH_BANK_REVIEW');
          } else {
            setStatus(type, 'PENDING_ADVISING_BANK_REVIEW');
          }
        } else {
          // If has requested confirmation party
          if (['WITHOUT'].includes(confirmation)) {
            setStatus(type, 'PENDING_ADVISING_BANK_REVIEW');
          } else {
            setStatus(type, 'PENDING_CONFIRMING_BANK_REVIEW');
          }
        }
        break;
      }

      case 'AAAA..': {
        if (availableWithBank) {
          setStatus(type, 'PENDING_AVAILABLE_WITH_BANK_REVIEW');
        } else {
          setStatus(type, 'PENDING_ADVISING_BANK_REVIEW');
        }
        break;
      }

      case 'AAARR.':
      case 'AAAR.R':
      case 'AAARRR':
      case 'AAAR..': {
        setStatus(type, 'REJECTED_BY_CONFIRMING_BANK');
        break;
      }

      case 'AAA.A.':
      case 'AAAAA.': {
        setStatus(type, 'PENDING_ADVISING_BANK_REVIEW');
        break;
      }

      case 'AAA.R.':
      case 'AAAAR.':
      case 'AAA.RR':
      case 'AAAARR':
      case 'AAAARA': {
        setStatus(type, 'REJECTED_BY_AVAILABLE_WITH_BANK');
        break;
      }

      case 'AAA..R':
      case 'AAAA.R':
      case 'AAA.AR':
      case 'AAAAAR':
      case 'AAARAR': {
        setStatus(type, 'REJECTED_BY_ADVISING_BANK');
        break;
      }

      case 'AAA..A':
      case 'AAA.AA':
      case 'AAARAA':
      case 'AAAAAA': {
        setStatus(type, 'ADVISED');
        break;
      }

      case 'AAAA.A': {
        if (availableWithBank) {
          setStatus(type, 'PENDING_AVAILABLE_WITH_BANK_REVIEW');
        } else {
          setStatus(type, 'ADVISED');
        }
        break;
      }
    }
  }

  $expose('$$response', response);
  return response;
}
