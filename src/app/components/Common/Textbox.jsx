import React from 'react';
import TextareaAutosize from 'react-textarea-autosize';

const Textbox = props => {
  const { minRows = 1, ...restProps } = props;

  return (
    <React.Fragment>
      {props.element === 'input' && (
        <input
          {...restProps}
          className={['is-print-invisible', props.className].join(' ')}
        />
      )}
      {props.element !== 'input' && (
        <TextareaAutosize
          {...props}
          minRows={minRows}
          className={['is-print-invisible', props.className].join(' ')}
        ></TextareaAutosize>
      )}
      {props.value && props.value.length ? (
        <div className="is-print-visible is-print-lc-form-input is-print-format">
          {props.value || null}
        </div>
      ) : (
        <div className="is-print-visible is-print-lc-form-input is-print-format"></div>
      )}
    </React.Fragment>
  );
};

export default Textbox;
