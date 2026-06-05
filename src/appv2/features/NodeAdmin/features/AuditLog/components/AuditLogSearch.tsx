import React from 'react';
import { useSelector } from 'react-redux';
import { UserInfo } from 'src/types';
import AvatarNameEmail from 'src/appv2/components/AvatarNameEmail';
import {
  auditLogRequestSearchSelector,
  auditLogAdminUsersSelector
} from '../redux';
import { OneFiltersSearch } from '@contour/ui-templates';

type AuditLogSearchProps = {
  placeholder: string;
  onChange(value: string[]): void;
};

const AuditLogSearch = ({ placeholder, onChange }: AuditLogSearchProps) => {
  const users = useSelector(auditLogAdminUsersSelector);
  const searchTags = useSelector(auditLogRequestSearchSelector);
  const suggestions = users.map((user: UserInfo) => ({
    label: (
      <AvatarNameEmail name={user.displayName} email={user.email} pad="small" />
    ),
    value: user.email
  }));
  return (
    <OneFiltersSearch
      type="TagInput"
      inputProps={{
        placeholder: placeholder,
        value: searchTags,
        reverse: true,
        onChange: onChange,
        suggestions: suggestions,
        dropHeight: 'medium'
      }}
    />
  );
};

export default AuditLogSearch;
