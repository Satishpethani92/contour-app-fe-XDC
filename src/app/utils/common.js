import { useEffect, useState } from 'react';
import { DOCUMENT_TYPE } from '../constant/DocumentType';

export const parseBooleanOrNullToValue = (
  booleanOrNull,
  valueIfTrue,
  valueIfFalse,
  valueIfNull = null
) => {
  if (booleanOrNull === true) {
    return valueIfTrue;
  } else if (booleanOrNull === false) {
    return valueIfFalse;
  } else {
    return valueIfNull;
  }
};

export const validateEmail = email => {
  const re =
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
};

export const fetchCurrency = value => {
  value = value?.trim() || '';
  let currency = value.split(/\s+/).pop();
  return /^([A-Z]{3})$/i.test(currency) ? currency : value;
};

export const GetViewPort = () => {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleWindowResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, []);

  // Return the width so we can use it in our components
  return { width };
};

// Viewport supported: min 1280 & max 1920
export const getTableContainerWidth = tableWidth => {
  let dcTableContainerWidth = (GetViewPort().width * tableWidth) / 100;
  if (dcTableContainerWidth < 1088) {
    dcTableContainerWidth = 1088;
  } else if (dcTableContainerWidth > 1632) {
    dcTableContainerWidth = 1632;
  }
  return dcTableContainerWidth;
};

export const checkIfTransportDocumentIncomplete = formData => {
  const documentWithTypeTransportDocument = formData.documentsRequired.find(
    document => document.documentType === DOCUMENT_TYPE.TRANSPORT_DOCUMENT
  );

  const subtype = documentWithTypeTransportDocument?.subtype ?? '';
  const isTransportDocumentIncomplete =
    documentWithTypeTransportDocument && subtype.trim().length === 0;

  return isTransportDocumentIncomplete;
};
