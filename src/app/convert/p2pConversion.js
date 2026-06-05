import { get, omit } from 'lodash';
import { userService } from 'src/app/services/user.service';
import { parseValidatedBy } from 'Tools';
import { format } from 'Wrappers/datefns';
import { nameParser } from '../pipes';

function getParticipant(participant) {
  return nameParser.beautify(participant);
}

function getAllParticipants(participants) {
  const allParticipants = [];
  participants.forEach(element => {
    const name = element.value || element;
    let participant = getParticipant(name);
    if (participant.length > 20)
      participant = `${participant.substring(0, 20)}...`;
    allParticipants.push(participant);
  });
  return allParticipants.join(', ');
}

function getParticipantOptions(participants) {
  return participants.map(item => {
    return {
      value: item,
      label: getParticipant(item)
    };
  });
}

function getDate(date) {
  return format(new Date(date), 'yyyy/MM/dd');
}

function getNextActionRole(validatedBy) {
  const status = parseValidatedBy(validatedBy);
  switch (status) {
    case '100':
      return 'Checker to review';
    case '111':
    case '110':
      return 'Approver to review';
    default:
      return '';
  }
}

function canExecute(validatedBy) {
  const status = parseValidatedBy(validatedBy);
  const maker = get(validatedBy, 'maker');
  const checker = get(validatedBy, 'checker');
  const approvers = get(validatedBy, 'approvers', []);
  const involvedRolesSet = new Set([maker, checker].concat(approvers));

  if (involvedRolesSet.has(userService.scopedId)) {
    // user who has made decision cannot verify anymore
    return false;
  }

  switch (status) {
    case '000':
      return userService.isMaker();
    case '100':
      return userService.isChecker();
    case '111':
    case '110':
      return userService.isApprover();
    default:
      return false;
  }
}

function getLcReceivers(parties, extraPartyList) {
  const myIdentity = userService.getIdentity();
  const receiverSet = new Set();

  Object.values(parties)
    .filter(party => !!party)
    .forEach(party => receiverSet.add(party));

  if (extraPartyList && Array.isArray(extraPartyList)) {
    extraPartyList
      .filter(party => !!party)
      .forEach(party => receiverSet.add(party));
  }

  // don't show myself on the receiver list
  receiverSet.delete(myIdentity);

  return [...receiverSet].map(party => ({
    value: party,
    label: getParticipant(party)
  }));
}

function getDpReceivers(parties) {
  return getLcReceivers(parties);
}

function replaceCurrency(followee, follower) {
  let amount = follower?.match(/\d+/);
  let currency = followee?.match(/[a-zA-Z]+/);
  amount = amount ? amount[0] : '';
  currency = currency ? currency[0] : '';
  return `${amount} ${currency}`;
}

function getPermittedFormOptions(formOptions, parties) {
  const permittedFormOptions = [];
  formOptions.forEach(option => {
    let isPermitted = option.permittedAuthors.includes('all');
    if (!isPermitted) {
      const myIdentity = userService.getIdentity();
      isPermitted = option.permittedAuthors.some(
        role => parties[role] === myIdentity
      );
    }
    if (isPermitted) {
      permittedFormOptions.push(omit(option, 'permittedAuthors'));
    }
  });
  return permittedFormOptions;
}

const P2PConversion = {
  getParticipant,
  getAllParticipants,
  getParticipantOptions,
  getDate,
  getNextActionRole,
  canExecute,
  getLcReceivers,
  getDpReceivers,
  replaceCurrency,
  getPermittedFormOptions
};

export { P2PConversion };
