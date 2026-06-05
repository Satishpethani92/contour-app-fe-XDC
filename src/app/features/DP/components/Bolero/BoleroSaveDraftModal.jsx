import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';

const BoleroSaveDraftModal = props => {
  const { t } = useTranslation();
  const handleSave = async () => {
    await props.onSave();
    props.onClose();
  };

  const handleDiscard = async () => {
    await props.onDiscard();
    props.onClose();
  };

  return (
    <div className="overlap-shield">
      <div className="overlap">
        <div className="overlap-header">
          <div className="overlap-header-icon is-warning">
            <SVG src="/assets/svgs/alert.svg" className="icon" />
          </div>
          <span className="overlap-header-text">
            {t(
              'features.DP.components.Bolero.BoleroSaveOrDraftModal.text.saveAsDraft'
            )}
          </span>
        </div>
        <div className="overlap-content">
          <p>
            {t(
              'features.DP.components.Bolero.BoleroSaveOrDraftModal.text.navigation'
            )}
          </p>
          <p>
            {t(
              'features.DP.components.Bolero.BoleroSaveOrDraftModal.text.saveBeforeLeave'
            )}
          </p>
        </div>
        <div className="overlap-footer">
          <div className="vt-col is-12 text-right">
            <button
              type="button"
              className="vt-btn is-link"
              onClick={props.onClose}
            >
              {t('common.button.cancel')}
            </button>
            <button
              type="button"
              className="vt-btn is-primary"
              onClick={handleDiscard}
            >
              {t('common.button.discardDraft')}
            </button>
            <button
              type="button"
              className="vt-btn is-primary"
              onClick={handleSave}
            >
              {t('common.button.saveDraft')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BoleroSaveDraftModal;
