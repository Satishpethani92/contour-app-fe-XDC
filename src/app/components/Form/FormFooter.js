import React from 'react';

import { Row } from '../../layouts';

import FormActionButton from './FormActionButton';

const FormFooter = props => {
  const {
    isReadOnly,
    isSubmitting,
    actionsAvailable,
    actionToBeConfirmed,
    onActionDispatch,
    onConfirm,
    onBack,
    t
  } = props;

  return (
    <Row className="no-print dp-action has-padding-horizontal">
      <div className="dp-action-row dp-buttons">
        <div className="is-flex-1">
          {actionsAvailable
            .filter(action => action.alignLeft)
            .map(action => (
              <FormActionButton
                key={action.type}
                action={action}
                disabled={isSubmitting || isReadOnly}
                onClick={onActionDispatch}
                t={t}
              />
            ))}
        </div>
        <div>
          {actionToBeConfirmed ? (
            <>
              <FormActionButton
                action={{
                  label: 'common.button.back'
                }}
                disabled={isSubmitting || isReadOnly}
                onClick={onBack}
                t={t}
              />
              <FormActionButton
                action={{
                  ...actionToBeConfirmed,
                  label: 'common.button.submit',
                  isPrimaryButton: true
                }}
                disabled={isSubmitting || isReadOnly}
                onClick={onConfirm}
                t={t}
              />
            </>
          ) : (
            actionsAvailable
              .filter(action => !action.alignLeft)
              .map(action => (
                <FormActionButton
                  key={action.type}
                  action={action}
                  disabled={isSubmitting || isReadOnly}
                  onClick={onActionDispatch}
                  t={t}
                />
              ))
          )}
        </div>
      </div>
    </Row>
  );
};

export default FormFooter;
