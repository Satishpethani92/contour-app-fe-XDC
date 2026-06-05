import React from 'react';
import { useTranslation } from 'react-i18next';
import { userRolePrivilege } from 'src/appv2/utils/api/userRole';
import styled from 'styled-components';

import { PRODUCT_LIST } from '../../../../appv2/constant/Product';
import { Col } from '../../../layouts';
import UserManagementUtils from '../../../utils/UserManagementUtils';
import { productRoleToI18nKey, productToI18nKey } from '../utils';

import { FieldData, FieldTitle, Row } from './Elements';

const UserProductRoleTable = ({ userRoleList }) => {
  const { t } = useTranslation();

  const productRoleMap = userRoleList
    .map(it =>
      it.productAccess.map(product =>
        it.businessAccess.map(business => [product, business])
      )
    )
    .reduce((acc, cur) => acc.concat(cur), [])
    .reduce((acc, cur) => acc.concat(cur), [])
    .reduce((acc, [productAccess, businessAccess]) => {
      if (!acc.has(productAccess)) {
        acc.set(productAccess, new Set());
      }
      acc.get(productAccess).add(businessAccess);
      return acc;
    }, new Map());

  const userPrivilegeSet = userRoleList
    .map(userRolePrivilege)
    .map(UserManagementUtils.getI18nKeyFromUserPrivilege)
    .reduce((acc, cur) => {
      acc.add(cur);
      return acc;
    }, new Set());

  const productList = PRODUCT_LIST.filter(it => productRoleMap.has(it));

  return userRoleList.length > 0 ? (
    <>
      <Row>
        <Col col={12}>
          <FieldTitle>
            {t('features.Settings.components.UserProfile.label.userRoleName')}
          </FieldTitle>
          <FieldData>
            {userRoleList
              .map(it => it.name)
              .map(UserManagementUtils.formatAccountRoleName)
              .join(', ')}
          </FieldData>
        </Col>
      </Row>
      <Row>
        <Col col={4}>
          <FieldTitle>{t('common.label.privileges')}</FieldTitle>
          <FieldData>
            {[...userPrivilegeSet.values()].map(t).join(', ')}
          </FieldData>
        </Col>
      </Row>
      {productList.length > 0 && (
        <ProductRoleTable>
          <ProductRoleRow>
            <Col col={4}>
              <FieldTitle>
                {t(
                  'features.UserManagement.UserRole.UserRoleDetail.label.product'
                )}
              </FieldTitle>
            </Col>
            <Col col={8}>
              <FieldTitle>{t('common.label.role')}</FieldTitle>
            </Col>
          </ProductRoleRow>
          {productList.map(it => (
            <ProductRowBodyRow key={it}>
              <Col col={4}>
                <StyledFieldData>{t(productToI18nKey[it])}</StyledFieldData>
              </Col>
              <Col col={8}>
                <StyledFieldData>
                  {[...productRoleMap.get(it).values()]
                    .map(it => t(productRoleToI18nKey[it]))
                    .join(', ')}
                </StyledFieldData>
              </Col>
            </ProductRowBodyRow>
          ))}
        </ProductRoleTable>
      )}
    </>
  ) : null;
};

const ProductRoleTable = styled(Row)`
  display: block;
`;

const ProductRoleRow = styled.div`
  display: flex;
`;

const ProductRowBodyRow = styled(ProductRoleRow)`
  border-bottom: solid 1px #dde3e8;
`;

const StyledFieldData = styled(FieldData)`
  margin: 8px 0;
`;

export default UserProductRoleTable;
