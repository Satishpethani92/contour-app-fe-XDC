import { DescriptiveStatus } from 'src/types';
import { States, states } from './helpers';

export type DescriptiveStatuses = States<typeof DescriptiveStatus>;

export default states(DescriptiveStatus);
