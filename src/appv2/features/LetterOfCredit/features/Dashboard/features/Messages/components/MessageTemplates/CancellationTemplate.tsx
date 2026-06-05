import React from 'react';
import { Text, Box } from '@contour/ui-templates/components';
import { isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import { Field, FormFieldType } from 'src/appv2/components/Form';
import { currentIdentityDisplayNameFromLocAppSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useAppI18nContext } from '../../i18n';

export const CancellationTemplate = () => {
  const t = useAppI18nContext();
  const identityDisplayName = useSelector(
    currentIdentityDisplayNameFromLocAppSelector
  );

  return (
    <Box pad={{ top: 'large' }} flex direction="column">
      <Box direction="column" gap="xsmall" margin={{ bottom: 'large' }}>
        <Text size="small" weight={600} color="ironGrey">
          {t('structuredTemplates', {
            context: 'descriptionTitle'
          })}
        </Text>
        <Text size="medium" color="slateGrey">
          {t('structuredTemplates:cancellationRequest', {
            context: 'description',
            party: identityDisplayName
          })}
        </Text>
        <Text size="small" color="ironGrey">
          {t('structuredTemplates', {
            context: 'descriptionNote'
          })}
        </Text>
      </Box>

      <Field
        input={{
          type: FormFieldType.TextArea,
          name: 'message',
          label: t('message'),
          placeholder: t('message_placeholder'),
          validate: message =>
            isEmpty(message)
              ? t('messageFormRequired', {
                  type: t('message')
                })
              : undefined,
          config: {
            maxLength: 10000
          }
        }}
      />
    </Box>
  );
};
