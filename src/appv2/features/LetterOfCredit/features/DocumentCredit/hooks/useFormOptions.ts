import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { getOptions, Option } from 'src/appv2/components/Form';
import { arrayMergeAndUniqueBy } from 'src/appv2/utils/array';
import { Feature } from 'src/appv2/utils/version';
import { DcFlowType, FlowApplicationDraft, Nullable } from 'src/types';
import { NotOnContour } from '../form';
import {
  DocumentCreditFormOptions,
  optionsSelector,
  formdataSelector,
  DocumentCreditForm,
  formVersionSelector,
  formCompatibleFeaturesSelector
} from '../redux';
import useFormFlow from './useFormFlow';

const SEARCH_MIN_COUNT = 3;

export const notOnContourSupportedOptions = [
  'beneficiaryOptions',
  'advisingBankOptions',
  'confirmingBankOptions',
  'availableWithBankOptions',
  'draweeBankOptions'
];

const notOnContourForbiddenFlows = [
  FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT,
  FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT
] as string[];

type UseFormOptionsOptFilter =
  | string[]
  | ((
      options: Option[],
      formValue: DocumentCreditForm,
      formVersion: Nullable<string>
    ) => Option[]);

export default <T extends keyof DocumentCreditFormOptions>(
  args: [T, string?, string?, UseFormOptionsOptFilter[]?]
): {
  options: Option[];
  state: DocumentCreditFormOptions[T];
  search?: (text: string) => void;
  optionsToAvoidSorting: Option[];
} => {
  const formVersion = useSelector(formVersionSelector);
  const formValue = useSelector(formdataSelector);
  const { flow, flowType } = useFormFlow();
  const allOptions = useSelector(optionsSelector);
  const compatibleFeatures = useSelector(formCompatibleFeaturesSelector);
  const [options, setOptions] = useState<Option[]>([]);
  const contextOptions = useRef<DocumentCreditFormOptions[T]>([]);
  const defaultOptions = useRef<Option[]>([]);
  const isNotOnContourSupported = compatibleFeatures?.find(
    x => x === Feature.DCApply
  );
  const optionNotOnContour = useMemo(() => {
    return { label: NotOnContour, value: NotOnContour };
  }, []);

  const [key, valueKey, labelKey, filters] = useMemo(
    () =>
      Array.isArray(args) ? args : [args, undefined, undefined, undefined],
    [args]
  );
  const extraOptions = useMemo(() => {
    if (isNotOnContourSupported && key === 'draweeBankOptions') {
      return [optionNotOnContour];
    }
    if (
      flow &&
      notOnContourForbiddenFlows.includes(flow) &&
      flowType === DcFlowType.E2E
    ) {
      return [];
    }
    if (isNotOnContourSupported && notOnContourSupportedOptions.includes(key)) {
      return [optionNotOnContour];
    }
    return [];
  }, [flow, flowType, isNotOnContourSupported, key, optionNotOnContour]);

  // Does not expects dynamic context,
  // hook consumer should only set static arguments.
  useEffect(() => {
    let localOptions = arrayMergeAndUniqueBy(
      getOptions(allOptions[key], valueKey, labelKey),
      extraOptions,
      'value'
    );
    filters?.forEach(filter => {
      if (typeof filter === 'function') {
        localOptions = filter(localOptions, formValue, formVersion);
      } else if (filter) {
        // Provides common exclusion filter.
        const excludeValues = filter.map(xKey => formValue[xKey]);
        localOptions = localOptions.filter(
          option => !excludeValues.includes(option.value)
        );
      }
    });

    contextOptions.current = allOptions[key];
    defaultOptions.current = localOptions;
    setOptions(localOptions);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allOptions, formValue, extraOptions]);

  const search = useCallback(
    (text: string) => {
      const lowerCaseText = text.toLowerCase();
      const searchedValueByLabel = defaultOptions.current.filter(
        option => option.label.toLocaleLowerCase().indexOf(lowerCaseText) > -1
      );
      const searchedValueByValue = defaultOptions.current.filter(
        option => option.label.toLocaleLowerCase().indexOf(lowerCaseText) > -1
      );
      setOptions(
        searchedValueByLabel ? searchedValueByLabel : searchedValueByValue
      );
    },
    [defaultOptions]
  );

  return useMemo(
    () => ({
      options,
      state: contextOptions.current,
      search:
        defaultOptions.current.length > SEARCH_MIN_COUNT ? search : undefined,
      optionsToAvoidSorting: extraOptions
    }),
    [extraOptions, options, search]
  );
};

export const useGenerateOptionsConfig = (
  ops: string[]
): {
  options: Option[];
  state: Option[];
  search?: (text: string) => void;
} => {
  const [options, setOptions] = useState<Option[]>([]);
  const contextOptions = useRef<Option[]>([]);
  const defaultOptions = useRef<Option[]>([]);
  useEffect(() => {
    const localOptions = getOptions(ops);
    contextOptions.current = localOptions;
    defaultOptions.current = localOptions;
    setOptions(localOptions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const search = useCallback(
    (text: string) => {
      const lowerCaseText = text.toLowerCase();
      setOptions(
        defaultOptions.current.filter(
          option => option.value.toLowerCase().indexOf(lowerCaseText) > -1
        )
      );
    },
    [defaultOptions]
  );
  return useMemo(
    () => ({
      options,
      state: contextOptions.current,
      search:
        defaultOptions.current.length > SEARCH_MIN_COUNT ? search : undefined
    }),
    [options, search]
  );
};
