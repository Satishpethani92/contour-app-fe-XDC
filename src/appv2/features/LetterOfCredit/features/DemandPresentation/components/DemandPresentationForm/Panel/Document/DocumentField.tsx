import React from 'react';
import { ComponentProps, useMemo } from 'react';
import { FormField } from 'src/appv2/components/Form';
import { replaceDocument } from '../../../../core';

const DocumentField = ({
  document,
  name: nameProp,
  ...props
}: ComponentProps<typeof FormField> & { document: string }) => {
  const name = useMemo(
    () => replaceDocument(nameProp, document),
    [document, nameProp]
  );

  if (!name) return null;
  return <FormField name={name} {...props} />;
};

export default DocumentField;
