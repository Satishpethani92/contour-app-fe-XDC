import { useMemo } from 'react';
import { TFunction } from 'i18next';
import { getI18n, TransProps } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import useMatchRoute from 'src/appv2/hooks/useMatchRoute';
import { FormTags } from '../../../enum';
import { routes } from '../routes';
import useFormFlow from './useFormFlow';
import useFormStatus from './useFormStatus';

type UseFormTitle = {
  t: TFunction;
  ns: string[];
  preview?: boolean;
  numberOfAmendment?: number;
};
type UseFormTitleReturned = {
  title: string;
  tags: string[] | undefined;
  descriptionProps: TransProps<string> | undefined;
};

export default ({ t, ns, preview }: UseFormTitle): UseFormTitleReturned => {
  const { pathname } = useLocation();
  const { flowI18nKey, flowReceiver } = useFormFlow();
  const { stateStatus, stateIndex } = useFormStatus();
  const matchRoute =
    useMatchRoute(pathname, routes) || routes.DocumentCreditCreate;

  const title = useMemo(() => {
    const titleI18nKey = 'title:documentCredit';
    if (matchRoute === routes.DocumentCreditCreate) {
      return t(titleI18nKey, { context: 'create' });
    }
    if (matchRoute === routes.DocumentCreditAmend) {
      return t(titleI18nKey, { context: 'amend' });
    }
    return typeof stateIndex === 'number'
      ? t('title:form', { context: flowI18nKey, version: stateIndex })
      : t('title:documentCredit');
  }, [flowI18nKey, matchRoute, stateIndex, t]);

  const descriptionProps = useMemo(
    () =>
      !preview &&
      flowI18nKey &&
      getI18n().exists(flowI18nKey, {
        ns,
        context: 'description'
      })
        ? ({
            t,
            i18nKey: flowI18nKey,
            context: 'description',
            values: { name: flowReceiver?.name }
          } as any)
        : undefined,
    [flowI18nKey, flowReceiver?.name, ns, preview, t]
  );

  const tags = useMemo(() => {
    const statusContext = preview ? FormTags.PREVIEW : stateStatus;
    return statusContext
      ? [t('status', { context: statusContext })]
      : undefined;
  }, [preview, stateStatus, t]);

  return useMemo(
    () => ({
      title,
      tags,
      descriptionProps
    }),
    [descriptionProps, tags, title]
  );
};
