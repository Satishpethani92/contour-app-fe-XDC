import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { isEmpty } from 'lodash';
import { Field, FormFieldType } from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../i18n';

/**
 * @note: The fields templates for different message type are divided individually so that in the future, we can add new fields specific to each message type.
 **/

export const GeneralMessageTemplate = () => {
  const t = useAppI18nContext();

  return (
    <Box fill>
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
