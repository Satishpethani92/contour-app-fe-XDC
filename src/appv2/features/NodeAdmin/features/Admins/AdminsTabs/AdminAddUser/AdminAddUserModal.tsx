import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo
} from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Button,
  Paragraph,
  toast
} from '@contour/ui-templates/components';
import { OneModal } from '@contour/ui-templates';
import { OneHeading, OneModalElement } from '@contour/ui-templates/one';
import { useAppDispatch } from 'src/store';
import { Form, Field, Option, getOptions } from 'src/appv2/components/Form';
import {
  isValid,
  ValidationPattern,
  isEmpty
} from 'src/appv2/utils/validation';
import { useAppI18nContext } from '../../i18n';
import {
  addAdminUser,
  adminRolesSelector,
  fetchAllAdminRoles
} from '../../redux';
import { AddUserButton } from './components';
import { AddAdminUserResponse } from 'src/types';

type AddAdminUsersData = {
  users: string[];
  roles: Option[];
};

const MAX_NUMBER_OF_USERS_PER_FORM = 10;

const AdminAddUser = () => {
  const [appDispatch, pending] = useAppDispatch();
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState<AddAdminUsersData>({
    users: [],
    roles: []
  });
  const [valid, setValid] = useState(false);
  const allAdminRoles = useSelector(adminRolesSelector);

  useEffect(() => {
    appDispatch(fetchAllAdminRoles());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const options = useMemo(
    () => getOptions(allAdminRoles, 'id', 'name'),
    [allAdminRoles]
  );

  const setFormState = useCallback((value?: AddAdminUsersData) => {
    setFormData({
      roles: value?.roles ?? [],
      users: value?.users ?? []
    });

    if (!value) {
      setValid(false);
    }
  }, []);

  const submit = useCallback(
    (value: AddAdminUsersData) => {
      appDispatch(
        addAdminUser({
          emails: value.users,
          roles: value.roles.map(role => role.value)
        })
      )
        .then((response: AddAdminUserResponse) => {
          const { successCount, totalCount, unsuccessfulRequests } = response;
          if (successCount > 0) {
            toast.success({
              title: t('toast:addAdminUsers', {
                context: 'success',
                count: successCount
              })
            });
          } else {
            toast.error({
              title: t('toast:addAdminUsers', {
                context: 'error'
              })
            });
          }
          // Toast for partial success
          if (
            unsuccessfulRequests.length !== 0 &&
            unsuccessfulRequests.length !== totalCount
          ) {
            toast.error({
              title: t('toast:addAdminUsers', {
                context: 'partialError',
                count: unsuccessfulRequests.length
              }),
              content: t('toast:addAdminUsers', {
                context: 'partialErrorSubtitle'
              })
            });
          }

          modalRef.current?.close();
          setFormState();
        })
        .catch(() => {
          toast.error({
            title: t('toast:addAdminUsers', {
              context: 'error'
            })
          });
        });
    },
    [appDispatch, t, setFormState]
  );

  return (
    <OneModal
      ref={modalRef}
      cancel={{ label: t('modal:cancel'), disabled: pending }}
      containerProps={{ width: '560px' }}
      onClose={setFormState}
    >
      {{
        trigger: <AddUserButton />,
        header: <OneHeading level={3}>{t('modal:addAdminUsers')}</OneHeading>,
        body: (
          <Form
            ref={formRef}
            value={formData}
            disabled={pending}
            validate="change"
            onValidate={({ valid: nextValid }) => {
              /**
               * @description https://fb.me/setstate-in-render
               * use setTimeout task to queue after render.
               */
              setTimeout(() => {
                setValid(nextValid);
              });
            }}
            onChange={setFormState}
            onSubmit={({ value }) => submit(value)}
          >
            <Paragraph margin={{ bottom: 'large' }}>
              {t('modal:addAdminUsersText')}
            </Paragraph>
            <Box gap="large">
              <Field
                margin="none"
                input={{
                  help: t('modal:emailHelp', {
                    max: MAX_NUMBER_OF_USERS_PER_FORM
                  }),
                  label: t('modal:email'),
                  name: 'users',
                  placeholder: t('modal:emailPlaceholder'),
                  type: 'TagInput',
                  required: true,
                  validate: (emails: string[]) => {
                    if (isEmpty(emails)) return t('validation:emailsIsEmpty');

                    if (emails.length > MAX_NUMBER_OF_USERS_PER_FORM) {
                      return t('validation:emailsExceedLimit');
                    }

                    const invalidEmails = emails.filter(
                      email => !isValid(ValidationPattern.Email, email)
                    );

                    if (invalidEmails.length)
                      return t('validation:emailsIsInvalid', {
                        emails: invalidEmails
                      });
                  }
                }}
              />
              <Field
                margin="none"
                input={{
                  help: t('modal:rolesHelp'),
                  label: t('modal:roles'),
                  name: 'roles',
                  options,
                  placeholder: t('modal:rolesPlaceholder'),
                  type: 'TagInput',
                  required: true,
                  validate: roles =>
                    isEmpty(roles) ? t('validation:rolesIsEmpty') : undefined
                }}
              />
            </Box>
          </Form>
        ),
        action: (
          <Button
            disabled={!valid || pending}
            label={t('modal:add')}
            onClick={() => {
              formRef.current?.submit();
            }}
            primary
          />
        )
      }}
    </OneModal>
  );
};

export default AdminAddUser;
