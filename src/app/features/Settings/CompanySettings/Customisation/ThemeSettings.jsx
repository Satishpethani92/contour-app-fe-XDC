import React from 'react';
import { HexColorPicker } from 'react-colorful';
import { useTranslation, Trans } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import CompanySettingsButton from '../components/CompanySettingsButton';

const ThemeSettings = ({
  fileInputRef,
  colorInputRef,
  logo,
  primaryColor,
  secondaryColor,
  onFileUploadClick,
  onLogoChange,
  toggleColorPanel,
  onPrimaryColorChange,
  onSecondaryColorChange,
  isColorPickerExpanded
}) => {
  const { t } = useTranslation();

  const handleColorChange = color => {
    onPrimaryColorChange({ hex: color });
  };

  return (
    <>
      <label className="lc-form-label">
        {t('features.CompanyProfile.CustomSettings.label.uploadCompanyLogo')}
      </label>
      <div className="custom-style-inputrow">
        <div
          className="custom-style-fileupload-container"
          style={{ backgroundImage: 'url(' + logo + ')' }}
        >
          <button
            className="custom-style-fileupload"
            onClick={onFileUploadClick}
          >
            {!logo && (
              <React.Fragment>
                <SVG
                  src="/assets/svgs/upload.svg"
                  className="icon ion-upload"
                ></SVG>
                <div className="csft">
                  <Trans i18nKey="features.CompanyProfile.CustomSettings.text.dragOrBrowseImage">
                    Drag an image file here or <br />
                    Browse to add your company logo here
                  </Trans>
                </div>
              </React.Fragment>
            )}
          </button>
        </div>
        <input
          id="logo"
          type="file"
          accept="image/png"
          onChange={onLogoChange}
          ref={fileInputRef}
          hidden
        />
        <label className="lc-form-label">
          {t(
            'features.Settings.CompanySettings.Customisation.text.uploadLogoInstruction'
          )}
        </label>
      </div>
      <Row>
        <label className="lc-form-label">
          {t(
            'features.Settings.CompanySettings.Customisation.label.themeColor'
          )}
        </label>
        <div className="custom-style-colorinput" ref={colorInputRef}>
          <div className="csic-hex">{primaryColor}</div>
          <div
            className="csic-color"
            style={{ backgroundColor: primaryColor }}
            onClick={toggleColorPanel}
          ></div>
          {isColorPickerExpanded && (
            <div className="csic-picker">
              <ColorPickerWrapper>
                <HexColorPicker
                  color={primaryColor}
                  onChange={handleColorChange}
                />
              </ColorPickerWrapper>
              <div className="has-padding-vertical">
                <CompanySettingsButton
                  data-testid="close"
                  onClick={toggleColorPanel}
                >
                  {t('common.button.close')}
                </CompanySettingsButton>
              </div>
            </div>
          )}
        </div>
      </Row>
      <Row>
        <label className="lc-form-label">
          {t(
            'features.Settings.CompanySettings.Customisation.label.themeTextColor'
          )}
        </label>
        <ColorRadioForm>
          <input
            type="radio"
            id="white"
            name="color"
            data-testid="white-color-radio"
            value={'#FFFFFF'}
            checked={secondaryColor === '#FFFFFF'}
            onChange={onSecondaryColorChange}
          />
          <label>{t('common.label.white')}</label>

          <input
            type="radio"
            id="black"
            name="color"
            data-testid="black-color-radio"
            value={'#000000'}
            checked={secondaryColor === '#000000'}
            onChange={onSecondaryColorChange}
          />
          <label>{t('common.label.black')}</label>
        </ColorRadioForm>
      </Row>
    </>
  );
};

const Row = styled.div`
  margin: 24px 0;
`;

const ColorPickerWrapper = styled.div`
  .react-colorful {
    width: 400px;
  }
`;

const ColorRadioForm = styled.form`
  input,
  label {
    vertical-align: middle;
  }

  input {
    margin: 0 8px 0 0;
    height: 20px;
    :focus {
      outline: none !important;
      box-shadow: none !important;
    }
  }

  label {
    margin-right: 24px;
    font-size: 14px;
  }
`;

export default ThemeSettings;
