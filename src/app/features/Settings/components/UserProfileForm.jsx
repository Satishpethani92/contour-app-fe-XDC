import { Col } from 'Layouts';
import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled, { css } from 'styled-components';

import Select from '../../../components/Common/Select';
import Toggle from '../../../components/Form/common/Toggle';
import { USER_SCOPE } from '../../../../appv2/constant/User';
import UserUtils from '../../../utils/UserUtils';
import { FieldData } from '../../DP/components/Overview/components/Elements';
import { useUserRoleListForUser } from '../hooks';

import {
  FieldTitle,
  FieldDescription,
  Row,
  Section,
  SectionSeparator,
  StyledInput,
  Title
} from './Elements';
import UserProductRoleTable from './UserProductRoleTable';

const UserProfileForm = ({
  user,
  onInputChange = () => {},
  onValueChange = () => {},
  onUserRolesSelectChange,
  missingItems = [],
  userProperties,
  allUserRoles,
  page,
  createFlow
}) => {
  const { t } = useTranslation();
  const userRoleList = useUserRoleListForUser(user);

  const isSAMLUser = UserUtils.getUserScope(user) === USER_SCOPE.SAML;
  const isDisplayNameMissing = missingItems.find(
    el => el.text === 'displayName'
  );
  const isUserEmailMissing = missingItems.find(el => el.text === 'email');
  const isUserRoleMissing = missingItems.find(el => el.text === 'roles');

  return (
    <>
      <Section>
        <Title>
          {page === 'myAccount'
            ? t('features.Settings.components.UserProfile.header.myProfile')
            : t('features.Settings.components.UserProfile.header.userProfile')}
        </Title>
        <Row>
          {!createFlow && (
            <Col col={6} data-label="displayName">
              <FieldTitle>
                {t('common.label.name')}
                {isDisplayNameMissing && <AlertIcon />}
              </FieldTitle>
              <StyledInput
                value={user?.displayName}
                onChange={onInputChange('user.displayName')}
                shouldHighlight={isDisplayNameMissing}
                disabled={isSAMLUser}
                maxLength={100}
              />
            </Col>
          )}
          <Col col={6} data-label="email">
            <FieldTitle>
              {t('common.label.email')}
              {isUserEmailMissing && <AlertIcon />}
            </FieldTitle>
            <StyledInput
              value={user?.email}
              onChange={createFlow ? onInputChange('user.email') : null}
              shouldHighlight={isUserEmailMissing}
              disabled={isSAMLUser || !createFlow}
            />
          </Col>
        </Row>
        {!createFlow && (
          <Row>
            <Col col={6}>
              <FieldTitle>
                {t('common.label.suffix', {
                  value: t('common.label.staffId'),
                  suffix: t('common.label.optional')
                })}
              </FieldTitle>
              <StyledInput
                value={user?.staffId}
                onChange={onInputChange('user.staffId')}
                disabled={isSAMLUser}
                maxLength={30}
              />
            </Col>
            <Col col={6}>
              <FieldTitle>
                {t('common.label.suffix', {
                  value: t(
                    'features.Settings.components.UserProfile.label.contactNumber'
                  ),
                  suffix: t('common.label.optional')
                })}
              </FieldTitle>
              <StyledInput
                value={user?.contactNumber}
                onChange={onInputChange('user.contactNumber')}
                disabled={isSAMLUser}
              />
            </Col>
          </Row>
        )}
      </Section>
      {!createFlow && (
        <>
          <SectionSeparator />
          <Section>
            <Row>
              <Col col={6}>
                <Title data-label="settings">
                  {t(
                    'features.Settings.components.UserProfile.header.userSettings'
                  )}
                </Title>
              </Col>
            </Row>
            <Row>
              <Col col={6}>
                <FieldTitle>
                  {t(
                    'features.Settings.components.UserProfile.label.actionEmails'
                  )}
                </FieldTitle>
                <FieldDescription>
                  {t(
                    'features.Settings.components.UserProfile.label.actionEmailsDescription'
                  )}
                </FieldDescription>
                <FieldData>
                  <Toggle
                    checked={userProperties.actionEmailEnabled}
                    onChange={onValueChange(
                      'userProperties.actionEmailEnabled'
                    )}
                  />
                </FieldData>
              </Col>
              <Col col={6}>
                <FieldTitle>
                  {t(
                    'features.Settings.components.UserProfile.label.notificationEmails'
                  )}
                </FieldTitle>
                <FieldDescription>
                  {t(
                    'features.Settings.components.UserProfile.label.notificationEmailsDescription'
                  )}
                </FieldDescription>
                <FieldData>
                  <Toggle
                    checked={userProperties.informationEmailEnabled}
                    onChange={onValueChange(
                      'userProperties.informationEmailEnabled'
                    )}
                  />
                </FieldData>
              </Col>
            </Row>
          </Section>
        </>
      )}
      {!isSAMLUser && (
        <>
          <SectionSeparator />
          <Section>
            <Row>
              <Col col={6}>
                <Title data-label="roles">
                  {t(
                    'features.Settings.components.UserProfile.header.userRole'
                  )}
                </Title>
              </Col>
              <Col col={6} />
            </Row>
            <Row>
              <Col col={6}>
                <StyledSelect
                  options={allUserRoles
                    .filter(role => role.status.active && role.roleEnabled)
                    .map(role => ({ value: role.id, label: role.name }))}
                  value={user?.activeRoleIds || []}
                  onChange={onUserRolesSelectChange}
                  shouldHighlight={isUserRoleMissing}
                  isMulti
                />
              </Col>
              <Col col={6} />
            </Row>
            <UserProductRoleTable userRoleList={userRoleList} />
          </Section>
        </>
      )}
    </>
  );
};

const StyledSelect = styled(Select)`
  ${props =>
    props.shouldHighlight &&
    css`
      .react-select__control {
        border-color: #f26363;
        :hover {
          border-color: #f26363;
        }
      }
    `}
`;

const AlertWrapper = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  font-size: 10px;
  line-height: 10px;
  background-color: #f26363;
  color: white;
  padding: 2px 3px;
  border-radius: 9px;
`;

const AlertIcon = () => {
  return (
    <AlertWrapper>
      <SVG
        src="/assets/svgs/alert.svg"
        className="icon ion-android-alert"
        data-tip="placeholder"
      />
    </AlertWrapper>
  );
};

export default UserProfileForm;
