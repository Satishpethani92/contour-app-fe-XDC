export function initForm(data) {
  let defaultCurrency = 'USD';
  let currency = data?.currency || defaultCurrency;
  let formdata = {
    invoiceNo: '',
    issuedDate: null,
    goods: '',
    weight: '',
    amount: ` ${currency}`,
    attachments: [],
    mailingType: 'DIGITAL_COPY_FOR_PRESENTATION',
    formdata: null
  };

  return formdata;
}

function _toForm(data) {
  let files = data.attachments;

  let formdata = {
    invoiceNo: data.invoiceNo,
    issuedDate: data.invoiceDate,
    goods: data.goods,
    weight: data.weight,
    amount: data.amount,
    attachments: files,
    mailingType: data.mailingType
  };

  return Object.assign(data, formdata);
}

export function toForm(props) {
  let formProps = [];

  if (props && props instanceof Array) {
    formProps = props.map(prop => {
      let newProp = _toForm(prop);
      if (prop.attachments) {
        newProp.attachments = prop.attachments.map((file, index) => {
          if (file.name === file.id) {
            // for older version with no file name in invoice
            return {
              name: `invoice-${prop.invoiceNo}-${index + 1}.pdf`,
              id: file.id
            };
          } else {
            return file;
          }
        });
      }
      return newProp;
    });
  }

  return formProps;
}

export function fromForm(formdata) {
  let data = {
    invoiceNo: formdata.invoiceNo,
    invoiceDate: formdata.issuedDate,
    goods: formdata.goods,
    weight: formdata.weight,
    amount: formdata.amount,
    mailingType: formdata.mailingType,
    transferMode: formdata.transferMode,
    transferReference: formdata.transferReference
  };

  return data;
}

export function fromForm2(formProps) {
  let props = [];

  if (formProps && formProps instanceof Array) {
    props = formProps.map(prop => {
      return fromForm(prop);
    });
  }

  return props;
}
