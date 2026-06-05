import React from 'react';
import { Col } from 'Layouts';
import { useTranslation } from 'react-i18next';

import Toggle from '../../../components/Form/common/Toggle';
import { USER_PROPERTY_KEY, USER_SCOPE } from '../../../../appv2/constant/User';
import UserUtils from '../../../utils/UserUtils';
import { convertTimeToUTC, format } from '../../../wrappers/datefns';
import { useUserRoleListForUser } from '../hooks';
import { languageToI18nKey, userScopeToI18nKey } from '../utils';

import {
  FieldData,
  FieldTitle,
  Row,
  Section,
  SectionSeparator,
  Title
} from './Elements';
import LanguagePicker from './LanguagePicker';
import UserProductRoleTable from './UserProductRoleTable';

const UserProfile = ({
  user,
  onLanguageChange = () => {},
  languageDisabled,
  page,
  lastLoginData
}) => {
  const inputPlaceholder = '-';
  const { t, i18n } = useTranslation();
  const userRoleList = useUserRoleListForUser(user);

  const isSAMLUser = UserUtils.getUserScope(user) === USER_SCOPE.SAML;
  const userPropertiesMap = UserUtils.getUserPropertiesMap(user);
  const defaultLanguage = page === 'myAccount' ? i18n.language : null;

  return (
    <>
      <Section>
        <Title>
          {page === 'myAccount'
            ? t('features.Settings.components.UserProfile.header.myProfile')
            : t('features.Settings.components.UserProfile.header.userProfile')}
        </Title>
        <Row>
          <Col col={4}>
            <FieldTitle>{t('common.label.name')}</FieldTitle>
            <FieldData>{user?.displayName}</FieldData>
          </Col>
          <Col col={4}>
            <FieldTitle>{t('common.label.username')}</FieldTitle>
            <FieldData>
              {user?.username?.replace(' (pending onboard)', '')}
            </FieldData>
          </Col>
          <Col col={4}>
            <FieldTitle>
              {t('common.label.suffix', {
                value: t('common.label.staffId'),
                suffix: t('common.label.optional')
              })}
            </FieldTitle>
            <FieldData>{user?.staffId || inputPlaceholder}</FieldData>
          </Col>
        </Row>
        <Row>
          <Col col={4}>
            <FieldTitle>{t('common.label.email')}</FieldTitle>
            <FieldData>{user?.email || inputPlaceholder}</FieldData>
          </Col>
          <Col col={4}>
            <FieldTitle>
              {t('common.label.suffix', {
                value: t(
                  'features.Settings.components.UserProfile.label.contactNumber'
                ),
                suffix: t('common.label.optional')
              })}
            </FieldTitle>
            <FieldData>{user?.contactNumber || inputPlaceholder}</FieldData>
          </Col>
          <Col col={4} />
        </Row>
      </Section>
      <SectionSeparator />
      <Section>
        <Title>
          {t('features.Settings.components.UserProfile.header.userSettings')}
        </Title>
        <Row>
          <Col col={4}>
            <FieldTitle>{t('common.label.userType')}</FieldTitle>
            <FieldData>
              {t(userScopeToI18nKey[UserUtils.getUserScope(user)])}
            </FieldData>
          </Col>
          <Col col={4} />
        </Row>
        <Row>
          <Col col={4}>
            <FieldTitle>
              {t('features.Settings.components.UserProfile.label.actionEmails')}
            </FieldTitle>
            <FieldData>
              <Toggle checked={user?.actionEmailEnabled} disabled hideSwitch />
            </FieldData>
          </Col>
          <Col col={4}>
            <FieldTitle>
              {t(
                'features.Settings.components.UserProfile.label.notificationEmails'
              )}
            </FieldTitle>
            <FieldData>
              <Toggle
                checked={user?.informationEmailEnabled}
                disabled
                hideSwitch
              />
            </FieldData>
          </Col>
          <Col col={4} />
        </Row>
        <Row>
          <Col col={4}>
            <FieldTitle>
              {t(
                'features.Settings.components.UserProfile.label.systemLanguage'
              )}
            </FieldTitle>
            {languageDisabled ? (
              <FieldData>
                {t(
                  languageToI18nKey[
                    userPropertiesMap.get(USER_PROPERTY_KEY.DEFAULT_LANGUAGE) ??
                      defaultLanguage
                  ]
                ) || inputPlaceholder}
              </FieldData>
            ) : (
              <LanguagePicker
                value={
                  userPropertiesMap.get(USER_PROPERTY_KEY.DEFAULT_LANGUAGE) ??
                  defaultLanguage
                }
                onChange={onLanguageChange}
              />
            )}
          </Col>
          <Col col={8} />
        </Row>
      </Section>
      {(!isSAMLUser || (isSAMLUser && userRoleList.length > 0)) && (
        <>
          <SectionSeparator />
          <Section>
            <Title>
              {t('features.Settings.components.UserProfile.header.userRole')}
            </Title>
            <UserProductRoleTable userRoleList={userRoleList} />
          </Section>
        </>
      )}
      {lastLoginData && (
        <>
          <SectionSeparator />
          <Section>
            <Title>
              {t('features.Settings.components.UserProfile.header.lastLogin')}
            </Title>
            <Row>
              <Col col={4}>
                <FieldTitle>
                  {t(
                    'features.Settings.components.UserProfile.header.IPAddress'
                  )}
                </FieldTitle>
                <FieldData>{lastLoginData.ipAddress}</FieldData>
              </Col>
              <Col col={4}>
                <FieldTitle>
                  {t(
                    'features.Settings.components.UserProfile.header.dateAndTime'
                  )}
                </FieldTitle>
                <FieldData>{`${format(
                  convertTimeToUTC(lastLoginData.recordedAt),
                  'yy/MM/dd HH:mm:ss'
                )}, UTC`}</FieldData>
              </Col>
            </Row>
          </Section>
        </>
      )}
    </>
  );
};

export default UserProfile;
