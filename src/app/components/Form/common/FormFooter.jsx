import React from 'react';

import FormActionButton from './FormActionButton';

const FormFooter = props => {
  const {
    isSubmitting,
    actionsAvailable,
    actionToBeConfirmed,
    onActionDispatch,
    onConfirm,
    onBack
  } = props;

  return (
    <div className="no-print dp-action has-border-bottom">
      <div className="dp-action-row dp-buttons">
        {actionToBeConfirmed ? (
          <>
            <FormActionButton
              action={{
                label: 'CANCEL'
              }}
              disabled={isSubmitting}
              onClick={onBack}
            />
            <FormActionButton
              action={{
                ...actionToBeConfirmed,
                label: 'CONFIRM',
                isPrimaryButton: true
              }}
              disabled={isSubmitting}
              onClick={onConfirm}
            />
          </>
        ) : (
          actionsAvailable.map(action => (
            <FormActionButton
              key={action.type}
              action={action}
              disabled={isSubmitting}
              onClick={onActionDispatch}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default FormFooter;
