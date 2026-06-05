import { NodeDetails } from 'src/types';

export const IDENTIFIER = 'NodeInformation';

export type NodeInformationSliceState = {
  [IDENTIFIER]: NodeInformationState;
};

export type NodeInformationState = {
  nodeDetails: NodeDetails;
};
