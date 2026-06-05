import React from 'react';
import { useTranslation } from 'react-i18next';

import { Col } from '../../../layouts';
import { CompanyProfileFieldData, FieldTitle, Row } from './Elements';
import { membershipIsLcEnabled } from 'src/appv2/utils/api/membership';

const CompanyGeneralInfo = ({ identity }) => {
  const { t } = useTranslation();

  const formatProductAccess = () => {
    const products = [];
    if (identity) {
      if (membershipIsLcEnabled(identity)) {
        products.push(
          ...[t('common.label.importDC'), t('common.label.exportDC')]
        );
      }
    }

    return products.join(', ');
  };
  const identifierType =
    identity?.membershipMetadata.aliases[
      identity?.membershipMetadata.otherIdentifierType
    ];

  return (
    <>
      <Row>
        <Col col={4}>
          <FieldTitle>
            {t('common.label.contourId', {
              productName: process.env.PRODUCT_NAME
            })}
          </FieldTitle>
        </Col>
        <Col>
          <CompanyProfileFieldData data-testid="contourId">
            {identity.clientId}
          </CompanyProfileFieldData>
        </Col>
      </Row>
      <Row>
        <Col col={4}>
          <FieldTitle>
            {t(
              'features.Settings.AccountSettings.CompanyProfile.label.companyLegalName'
            )}
          </FieldTitle>
        </Col>
        <Col>
          <CompanyProfileFieldData data-testid="companyLegalName">
            {identity.membershipMetadata.legalName}
          </CompanyProfileFieldData>
        </Col>
      </Row>
      <Row>
        <Col col={4}>
          <FieldTitle>
            {t(
              'features.Settings.AccountSettings.CompanyProfile.label.contourName',
              { productName: process.env.PRODUCT_NAME }
            )}
          </FieldTitle>
        </Col>
        <Col>
          <CompanyProfileFieldData data-testid="contourName">
            {identity.membershipMetadata.displayName}
          </CompanyProfileFieldData>
        </Col>
      </Row>
      <Row>
        <Col col={4}>
          <FieldTitle>{t('common.label.role')}</FieldTitle>
        </Col>
        <Col>
          <CompanyProfileFieldData data-testid="role">
            {t(
              identity.membershipMetadata.isBank
                ? 'common.label.bank'
                : 'common.label.corporate'
            )}
          </CompanyProfileFieldData>
        </Col>
      </Row>
      {identity.membershipMetadata.otherIdentifierType && identifierType && (
        <Row>
          <Col col={4}>
            <FieldTitle data-testid="identifierType">
              {t(
                `features.Settings.AccountSettings.CompanyProfile.label.${identity.membershipMetadata.otherIdentifierType}`
              )}
            </FieldTitle>
          </Col>
          <Col>
            <CompanyProfileFieldData data-testid="identifierTypeValue">
              {identifierType}
            </CompanyProfileFieldData>
          </Col>
        </Row>
      )}
      <Row>
        <Col col={4}>
          <FieldTitle>
            {t(
              'features.Settings.AccountSettings.CompanyProfile.label.registeredAddress'
            )}
          </FieldTitle>
        </Col>
        <Col>
          <CompanyProfileFieldData data-testid="registeredAddress">
            {identity.membershipMetadata.address}
          </CompanyProfileFieldData>
        </Col>
      </Row>
      <Row>
        <Col col={4}>
          <FieldTitle>
            {t(
              'features.Settings.AccountSettings.CompanyProfile.label.productAccess'
            )}
          </FieldTitle>
        </Col>
        <Col>
          <CompanyProfileFieldData data-testid="productAccess">
            {formatProductAccess()}
          </CompanyProfileFieldData>
        </Col>
      </Row>
    </>
  );
};

export default CompanyGeneralInfo;
