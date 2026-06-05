import { Nullable, ProductType } from 'src/types';
import { LetterOfCreditStateObjectUI } from '../../../redux';

export const IDENTIFIER = 'Dashboard';

export type BreadcrumbsType = {
  label: string;
  routeTo?: string;
};

/**
 *  @notes @TODO
 *  Seems like we abuse this data structure. `index` in `LetterOfCreditStateObjectUI`
 *  can be used for lcVersion, numberOfAmendment, and dpSequenceNumber.
 * */
export type OverviewTableUI = LetterOfCreditStateObjectUI & {
  isOriginal?: boolean;
  presentedTime?: number;
  issuedTimezoneId?: string;
  type?: string | null; // TODO: remove, route type use by legacy component.
  proposalDate?: number;
  lcVersion?: number;
  numberOfAmendment?: number;
  dpSequenceNumber?: number;
};

export type OverviewUI = {
  reference: string;
  applicant: string;
  amount: string;
  expiryDate: string;
};

export type DashboardState = {
  breadcrumbs: BreadcrumbsType[];
  dcType: ProductType | undefined;
  overview: OverviewUI;
  latest: Nullable<OverviewTableUI>;
  original: Nullable<OverviewTableUI>;
  amendments: OverviewTableUI[];
  presentations: OverviewTableUI[];
};

export type DashboardSliceState = {
  [IDENTIFIER]: DashboardState;
};
