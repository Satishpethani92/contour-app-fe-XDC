import { get, has, merge, isEmpty } from 'lodash';
import { httpService, Logger, userService } from 'Services';

import { DP_DRAFT_FLOW } from '../../constant/DP';
import { USER_TYPE } from '../../../appv2/constant/User';

export class DPService {
  constructor() {
    this.doc = null;
    this.dp = null;
    this.lcRef = null;
    this.lcAppLinId = null;
  }

  /**
   * Get Document Presentation and its documents by its LinearID
   * Optimized the sequence, made it faster.
   *
   * @param {*} id The linear ID of DP
   * @returns
   * {
   *      dp:                 any,
   *      audits:             [],
   *      lc                  any | null,
   *      lcAmendments:       Array<any> | null,
   *      lcHistories:        Array<any> | null,
   *      invoice:            any | null,
   *      digitalDocument:    any | null,
   *      titleTransferredHistories: Array<any> | null,
   *      certOfOrigin:       { attachments: Array<{ name: string, id: string, subtype: string, type: string }>, documentMailingType: boolean},
   *      packingList:        { attachments: Array<{ name: string, id: string, subtype: string, type: string }>, documentMailingType: boolean},
   *      otherDocs:          { attachments: Array<{ name: string, id: string, subtype: string, type: string }>, documentMailingType: boolean}
   * }
   * @memberof DPService
   */
  getDPAndDocuments(idOrObj) {
    let LOC = null;
    let documents = {
      dp: {},
      lc: {},
      lcAmendments: [],
      audits: [],
      lcLatestAmendment: null,
      lcHistories: [],
      lcLatestRequest: null,
      invoice: null,
      digitalDocument: null,
      requiredDocument: [],
      titleTransferredHistories: [],
      certOfOrigin: null,
      packingList: null,
      otherDocs: null
    };

    const promise =
      typeof idOrObj === 'string'
        ? httpService.getDPAndDraft(idOrObj)
        : Promise.resolve(idOrObj);

    return promise
      .then(dpResponse => {
        // draft creation
        if (!dpResponse._data) {
          dpResponse = {
            ref: Date.now(),
            _data: {
              ...dpResponse.drafts[0]._data,
              ...dpResponse.drafts[0].action.args,
              status: 'Creation'
            },
            drafts: dpResponse.drafts
          };
        }

        const documentLinearId = get(dpResponse, '_data.documentsRef.id');
        const dpLinearId = get(dpResponse, '_data.linearId.id');
        return Promise.all([
          Promise.resolve(dpResponse),
          dpResponse.hasDocuments
            ? httpService
                .getTheLatestDocumentByLinearId(documentLinearId)
                .catch(e => null)
            : Promise.resolve(null),
          httpService.getDPHistoryByLinearId(dpLinearId)
        ]);
      })
      .then(([dpResponse, documentsResponse, dpHistoryResponse]) => {
        if (dpResponse.drafts) {
          const flow = get(dpResponse, 'drafts[0].action.flow');
          const userIdentity = userService.identity;

          switch (flow) {
            case DP_DRAFT_FLOW.BANK_FORWARD:
              dpResponse._data = {
                ...dpResponse._data,
                ...dpResponse.drafts[0].action.args
              };
              dpResponse._data.remittanceRefByAdvisingBank = get(
                dpResponse,
                'drafts[0].action.args.remittanceInstr'
              );
              dpResponse._data.noticeOfCompleteness = get(
                dpResponse,
                'drafts[0].action.args.noticeOfCompleteness'
              );
              if (
                get(dpResponse, '_data.intendedRecipientOfBeneficiary') ===
                userIdentity
              ) {
                dpResponse._data.nominatedBankAddress = get(
                  dpResponse,
                  'drafts[0].action.args.ourAddress'
                );
              } else if (
                get(dpResponse, '_data.presentedThrough') === userIdentity
              ) {
                dpResponse._data.presentedThroughAddress = get(
                  dpResponse,
                  'drafts[0].action.args.ourAddress'
                );
              }
              break;

            default:
              dpResponse._data = {
                ...dpResponse._data,
                ...dpResponse.drafts[0].action.args
              };
              break;
          }
        }

        return Promise.resolve([
          dpResponse,
          documentsResponse,
          dpHistoryResponse
        ]);
      })
      .then(([dpResponse, documentsResponse, dpHistoryResponse]) => {
        LOC = dpResponse._data.loc;
        documents.dp = dpResponse;
        documents.lc = LOC;
        documents.audits = dpHistoryResponse;
        documents.requiredDocument = LOC._data.props.documentsRequired || [];
        documents.documentsSource = dpResponse._data.documentsSource;

        this.lcRef = dpResponse._data.loc.ref;
        this.lcAppLinId =
          get(dpResponse, '_data.loc._data.appLinId.id') || null;
        this.dp = dpResponse;

        let userType = userService.userType;
        const userIdentity = userService.identity;
        let promiseList = [Promise.resolve(dpResponse)];
        const invoiceId = get(documentsResponse, '_data.invoice.id');

        const certOfOriginDraft = get(
          dpResponse,
          'drafts[0].action.args.certOfOrigin',
          null
        );
        const packingListDraft = get(
          dpResponse,
          'drafts[0].action.args.packingList',
          null
        );
        const otherDocsDraft = get(
          dpResponse,
          'drafts[0].action.args.otherDocs',
          null
        );
        const docsInDraft = {};

        if (certOfOriginDraft) {
          docsInDraft.certOfOrigin = certOfOriginDraft;
        }
        if (packingListDraft) {
          docsInDraft.packingList = packingListDraft;
        }
        if (otherDocsDraft) {
          docsInDraft.otherDocs = otherDocsDraft;
        }

        const documentsAndDraftsResponse = merge(documentsResponse, {
          _data: merge(get(documentsResponse, '_data', {}), docsInDraft)
        });

        promiseList.push(documentsAndDraftsResponse);

        // invoice
        if (invoiceId) {
          const invoiceDraft = get(
            dpResponse,
            'drafts[0].action.args.invoice',
            null
          );
          if (invoiceDraft) {
            promiseList.push(
              Promise.resolve({
                _data: invoiceDraft
              })
            );
          } else {
            promiseList.push(httpService.getInvoiceByInvoiceId(invoiceId));
          }
        } else {
          if (dpResponse._data.invoice) {
            promiseList.push(
              Promise.resolve({ _data: dpResponse._data.invoice })
            );
          } else {
            promiseList.push(Promise.resolve(null));
          }
        }

        // transport document
        let transportDocPromise;
        let transportDocDraft = get(
          dpResponse,
          'drafts[0].action.args.billOfLading'
        );
        if (dpResponse.drafts) {
          if (transportDocDraft) {
            if (
              get(dpResponse, 'drafts[0].action.args.documentsSource') ===
              'CONTOUR_BOLERO'
            ) {
              transportDocPromise = Promise.resolve({
                _data: {
                  ...get(dpResponse, 'drafts[0].action.args.billOfLading'),
                  boleroProps: {
                    docId: get(transportDocDraft, 'boleroDocument', {}),
                    nextTransferType: {
                      type: transportDocDraft.endorsementType,
                      endorsee: transportDocDraft.endorsee
                    }
                  }
                },
                _type: 'BillOfLadingState'
              });
            } else {
              transportDocPromise = Promise.resolve({
                _data: get(dpResponse, 'drafts[0].action.args.billOfLading'),
                _type: 'BillOfLadingState'
              });
            }
          } else if (
            get(dpResponse, '_data.documentsSource', null) === 'CONTOUR_BOLERO'
          ) {
            transportDocPromise = this.resolveDocument(
              documentsResponse && documentsResponse._bolLinId,
              p => httpService.getBol(p)
            ).then(doc => ({
              _data: {
                boleroProps: {
                  ...get(doc, '_data.boleroProps', {}),
                  nextTransferType: {
                    type: get(
                      dpResponse,
                      'drafts[0].action.args.endorsementType'
                    ),
                    endorsee: get(dpResponse, 'drafts[0].action.args.endorsee')
                  }
                }
              },
              _type: 'BillOfLadingState'
            }));
          } else if (
            get(dpResponse, '_data.documentsSource', null) === 'CONTOUR'
          ) {
            transportDocPromise = this.resolveDocument(
              !documentsResponse
                ? get(dpResponse, '_data.billOfLading')
                : documentsResponse._bolLinId,
              p => httpService.getBol(p)
            );
          }
        } else {
          let billOfLading = dpResponse._data.billOfLading;
          if (
            dpResponse._data.billOfLading &&
            dpResponse._data.billOfLading.boleroDocument
          ) {
            billOfLading = {
              _data: {
                ...dpResponse._data.billOfLading,
                boleroProps: {
                  docId: dpResponse._data.billOfLading.boleroDocument,
                  nextTransferType: {
                    type: dpResponse._data.billOfLading.endorsementType,
                    endorsee: dpResponse._data.billOfLading.endorsee
                  }
                }
              }
            };
          }
          transportDocPromise = this.resolveDocument(
            !documentsResponse ? billOfLading : documentsResponse._bolLinId,
            p => httpService.getBol(p),
            get(dpResponse, '_data.documentsSource', null) ===
              'CONTOUR_BOLERO' ||
              get(dpResponse, '_data.documentsSource', null) === 'CONTOUR'
          );
        }
        promiseList.push(transportDocPromise);

        // advice of refusal
        const aor = {
          confirmingBankId: get(
            dpResponse,
            '_data.advicesOfRefusal.confirmationBank.id'
          ),
          issuingBankId: get(
            dpResponse,
            '_data.advicesOfRefusal.issuingBank.id'
          ),
          nominatedBankId: get(
            dpResponse,
            '_data.advicesOfRefusal.nominatedBank.id'
          )
        };
        const AORByIssuingBankPromise = aor.issuingBankId
          ? httpService.getAORById(aor.issuingBankId).catch(err => {
              Logger.error(err);
              return Promise.resolve(null);
            })
          : Promise.resolve(null);
        const AORByConfirmingBankPromise = aor.confirmingBankId
          ? httpService.getAORById(aor.confirmingBankId).catch(err => {
              Logger.error(err);
              return Promise.resolve(null);
            })
          : Promise.resolve(null);
        const AORByNominatedBankPromise = aor.nominatedBankId
          ? httpService.getAORById(aor.nominatedBankId).catch(err => {
              Logger.error(err);
              return Promise.resolve(null);
            })
          : Promise.resolve(null);
        promiseList.push(AORByIssuingBankPromise);
        promiseList.push(AORByConfirmingBankPromise);
        promiseList.push(AORByNominatedBankPromise);

        // bill instructions
        const billInstructionsPromise = this.resolveDocument(
          dpResponse._data.billInstructions,
          () => httpService.getBillInstructions(dpResponse.ref),
          userType === USER_TYPE.applicant || userType === USER_TYPE.issuer
        );
        promiseList.push(billInstructionsPromise);

        // dc instructions
        let dcInstructionsPromise;
        const exportDcInstructions = get(
          dpResponse,
          '_data.coverLetters.beneficiary.exportDCInstructions',
          get(dpResponse, '_data.exportDCInstructions', null)
        );
        if (dpResponse.drafts) {
          dcInstructionsPromise = Promise.resolve(
            [
              USER_TYPE.beneficiary,
              USER_TYPE.adviser,
              USER_TYPE.issuer
            ].includes(userType)
              ? get(
                  dpResponse,
                  'drafts[0].action.args.exportDCInstructions',
                  exportDcInstructions
                )
              : null
          );
        } else {
          dcInstructionsPromise = Promise.resolve(
            [
              USER_TYPE.beneficiary,
              USER_TYPE.adviser,
              USER_TYPE.issuer
            ].includes(userType)
              ? exportDcInstructions
              : null
          );
        }
        promiseList.push(dcInstructionsPromise);

        // remittance instructions
        const draftRemittanceInstructions = get(
          dpResponse,
          'drafts[0].action.args.remittanceInstructions',
          null
        );
        const presentThroughCoverLetter = get(
          dpResponse,
          '_data.coverLetters.presentThrough.remittanceInstructions',
          null
        );
        const nominatedBankCoverLetter = get(
          dpResponse,
          '_data.coverLetters.nominatedBank.remittanceInstructions',
          null
        );
        const confirmingBankCoverLetter = get(
          dpResponse,
          '_data.coverLetters.confirmationBank.remittanceInstructions',
          null
        );
        const nomBankLCRef = get(
          dpResponse,
          'drafts[0].action.args.nomBankLCRef',
          null
        );
        const presentedThrough = get(
          dpResponse,
          '_data.presentedThrough',
          null
        );
        const isPresentedThruNominatedBank =
          presentedThrough &&
          presentedThrough ===
            get(dpResponse, '_data.partiesFromStates.availableWithBank');
        const isIssuerOrAdvisor =
          userType === USER_TYPE.issuer || userType === USER_TYPE.adviser;
        const lcConfirmingBank = get(
          dpResponse,
          '_data.loc._data.partiesFromStates.confirmingBank',
          null
        );
        const nominatedBankIsLcConfirmingBank =
          lcConfirmingBank &&
          lcConfirmingBank ===
            get(
              dpResponse,
              '_data.coverLetters.nominatedBank.participants[0]',
              null
            );

        const remittanceByConfirmingBankPromise = Promise.resolve(
          isIssuerOrAdvisor &&
            (confirmingBankCoverLetter ||
              (nominatedBankIsLcConfirmingBank && nominatedBankCoverLetter))
        );
        promiseList.push(remittanceByConfirmingBankPromise);

        if (draftRemittanceInstructions && nomBankLCRef) {
          promiseList.push(
            Promise.resolve(
              get(dpResponse, '_data.nominatedBank') === userIdentity
                ? draftRemittanceInstructions
                : nominatedBankCoverLetter
            )
          );
        } else {
          promiseList.push(
            Promise.resolve(
              isIssuerOrAdvisor &&
                !nominatedBankIsLcConfirmingBank &&
                nominatedBankCoverLetter
            )
          );
        }

        if (draftRemittanceInstructions && nomBankLCRef) {
          promiseList.push(
            Promise.resolve(
              get(dpResponse, '_data.presentedThrough') === userIdentity &&
                !isPresentedThruNominatedBank
                ? Promise.resolve(draftRemittanceInstructions)
                : presentThroughCoverLetter
            )
          );
        } else {
          promiseList.push(
            Promise.resolve(
              isIssuerOrAdvisor && !isPresentedThruNominatedBank
                ? presentThroughCoverLetter
                : null
            )
          );
        }

        // essDocs drafts
        if (get(dpResponse, '_data.documentsSource') === 'ESSDOCS') {
          const parcelId =
            dpResponse?.drafts?.[0]?.action?.args?.externalDocs?.[0] ??
            documentsResponse?._data?.externalDocs?.[0] ??
            null;

          if (parcelId) {
            promiseList.push(
              Promise.all([
                httpService.listEssDocsCustomers(),
                httpService.getESetByParcelId(parcelId),
                httpService.getESetActions(parcelId).catch(() => ({
                  apiActions: [],
                  draftActions: []
                }))
              ])
            );
          } else {
            promiseList.push([]);
          }
        } else {
          promiseList.push([]);
        }

        return Promise.all(promiseList);
      })
      .then(
        ([
          dpResponse,
          documentsResponse,
          invoiceResponse,
          bolResponse,

          AORByIssuerResponse,
          AORByConfirmingResponse,
          AORNominatedResponse,

          billInstructions,
          DCInstructions,
          remittanceInstructionByConfirmBankResponse,
          remittanceInstructionByNominatedBankResponse,
          remittanceInstructionByPresentThroughResponse,

          essDocsResponse
        ]) => {
          documents.invoice = invoiceResponse;
          documents.digitalDocument = bolResponse;

          documents._bolLinId = get(documentsResponse, '_bolLinId');
          documents.billInstructions = billInstructions;
          documents.exportDCInstructions = get(
            DCInstructions,
            '_data.props',
            DCInstructions
          );
          documents.remittanceInstrByConfirmingBank = get(
            remittanceInstructionByConfirmBankResponse,
            '_data.props',
            remittanceInstructionByConfirmBankResponse
          );
          documents.remittanceInstrByNominatedBank = get(
            remittanceInstructionByNominatedBankResponse,
            '_data.props',
            remittanceInstructionByNominatedBankResponse
          );
          documents.remittanceInstrByPresentingBank = get(
            remittanceInstructionByPresentThroughResponse,
            '_data.props',
            remittanceInstructionByPresentThroughResponse
          );

          documents.adviceOfRefusalByIssuingBank = get(
            AORByIssuerResponse,
            '_data.props',
            AORByIssuerResponse
          );
          documents.adviceOfRefusalByConfirmingBank = get(
            AORByConfirmingResponse,
            '_data.props',
            AORByConfirmingResponse
          );
          documents.adviceOfRefusalByNominatedBank = get(
            AORNominatedResponse,
            '_data.props',
            AORNominatedResponse
          );

          const [customers, eSetData, eSetActions] = essDocsResponse;
          documents.essDocs = {
            customers,
            eSetData,
            eSetActions
          };

          let promiseList = [
            Promise.resolve(dpResponse),
            Promise.resolve(documentsResponse)
          ];
          let owner = get(LOC, '_data.props.parties.applicant');

          if (
            get(dpResponse, '_data.documentsSource') === 'CONTOUR_BOLERO' &&
            documents._bolLinId
          ) {
            promiseList.push(
              httpService.getBolHistory(documents._bolLinId.id, owner)
            );
          } else {
            promiseList.push(Promise.resolve(null));
          }

          if (documents.invoice) {
            documents.invoice.amountOfUtilisation =
              this.calculateTotalUtilizedAmount(
                get(documents, 'invoice._data.props')
              );
          }

          return Promise.all(promiseList);
        }
      )
      .then(
        ([dpResponse, documentsResponse, titleTransferredHistoryResponse]) => {
          // re-order bolero by history by recordedDate
          documents.titleTransferredHistories =
            titleTransferredHistoryResponse || [];
          documents.titleTransferredHistories.sort(
            (a, b) => a.recordedDate - b.recordedDate
          );

          documents.certOfOrigin = get(
            documentsResponse,
            '_data.certOfOrigin',
            get(dpResponse, '_data.certOfOrigin')
          );
          documents.packingList = get(
            documentsResponse,
            '_data.packingList',
            get(dpResponse, '_data.packingList')
          );
          documents.otherDocs = get(
            documentsResponse,
            '_data.otherDocs',
            get(dpResponse, '_data.otherDocs')
          );
          documents.externalDocs = get(
            documentsResponse,
            '_data.externalDocs',
            get(dpResponse, '_data.externalDocs', null)
          );

          documents.discrepancies = get(
            documentsResponse,
            '_data.discrepancies'
          );

          this.doc = documents;
          return Promise.resolve(documents);
        }
      )
      .catch(err => {
        return Promise.reject(err);
      });
  }

  /**
   * Return sum-up amount used in this DP
   * @returns TotalAmount
   * @example
   *  interface TotalAmount {
   *      amount: number,
   *      unit: string
   *  }
   */
  getUsedAmount() {
    if (get(this.dp, '_data.amountDrawn')) {
      let amounts = this.dp._data.amountDrawn.split(' ');
      let amount = parseFloat(amounts[0]);
      let unit = amounts[1];
      return {
        amount,
        unit,
        toString: () => {
          return [amount, unit].join(' ');
        }
      };
    }

    return {
      amount: 0,
      unit: 'USD',
      toString: () => {
        return '0.00 USD';
      }
    };
  }

  getCurrencyUnit() {
    if (get(this.dp, '_data.amountDrawn')) {
      let amounts = this.dp._data.amountDrawn.split(' ');
      return amounts[1];
    }

    return 'USD';
  }

  /**
   * Get documents in this DP
   */
  getDoc() {
    return this.doc;
  }

  /**
   * Get Lc Ref which this DP belongs to
   */
  getLcRef() {
    return this.lcRef;
  }

  /**
   * Get Lc App Linear Id this DP belongs to
   */
  getLcAppLinId() {
    return this.lcAppLinId;
  }

  /**
   * Get this dp
   */
  getDP() {
    return this.dp;
  }

  /**
   * Get the presentation date of this dp
   */
  getPresentationDate() {
    return get(this.dp, '_data.presentationDate');
  }

  /**
   * Sum up all the used amount of all invoices
   * @param {invoicePropsList} invoiceProps
   */
  calculateTotalUtilizedAmount(invoiceProps) {
    if (!invoiceProps) {
      return '0 USD';
    }

    let totalNumber = 0;
    let overallCurrency = '';

    invoiceProps.forEach(invoiceProp => {
      let invoiceAmount = get(invoiceProp, 'amount');
      if (!isEmpty(invoiceAmount)) {
        let amount = parseFloat(invoiceAmount.split(/\s+/)[0]);
        let currency = invoiceAmount.split(/\s+/)[1];
        if (isNaN(amount) === false) {
          totalNumber += amount;
          overallCurrency = currency;
        }
      }
    });

    return totalNumber + ' ' + overallCurrency;
  }

  /**
   *  Decide whether the document can/should be retrieved
   *  and how to retrieve it.
   *  Drafts return object and not the reference
   *  @param {toAnalyze} string | null | object
   *  @param {api} Promise
   *  @param {condition} boolean
   */
  resolveDocument(toAnalyze, api, condition = true) {
    if (!condition || !toAnalyze) {
      return Promise.resolve(null);
    }

    if (/^[A-F0-9]{64}(\([0-9]\))?$/.test(toAnalyze)) {
      return api(toAnalyze).catch(Logger.error);
    } else if (has(toAnalyze, 'externalId') && has(toAnalyze, 'id')) {
      return api(toAnalyze.id).catch(Logger.error);
    } else {
      return Promise.resolve(toAnalyze);
    }
  }
}
