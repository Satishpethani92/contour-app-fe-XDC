import React from 'react';

import FieldHintPopup from '../Common/FieldHintPopup';

import FieldChangeEntry from './FieldChangeEntry';

/**
 * @param fieldName
 * @param toggleFieldHint
 * @param diffObjList:  {add: string, subFieldName: string (optional)} |
 *                      {remove: string, subFieldName: string (optional)} |
 *                      {change: boolean, changeFrom: string, changeTo: string, subFieldName: string (optional)}
 */
const FieldChangeHint = ({ fieldName, toggleFieldHint, diffObjList }) => {
  return Array.isArray(diffObjList) && diffObjList.length > 0 ? (
    <FieldHintPopup fieldName={fieldName} toggleFieldHint={toggleFieldHint}>
      {diffObjList.map((diffObj, index) => (
        <FieldChangeEntry key={index} fieldName={fieldName} diffObj={diffObj} />
      ))}
    </FieldHintPopup>
  ) : null;
};

export default FieldChangeHint;
